-- 0002: Row Level Security. Данные изолированы по семье (критерий 10 ТЗ).

alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.items enable row level security;
alter table public.budget_limits enable row level security;

-- Вспомогательная функция: id семьи текущего пользователя (или null).
-- SECURITY DEFINER нужен, чтобы избежать рекурсии политик на family_members.
create or replace function public.current_family_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select family_id from public.family_members where user_id = auth.uid() limit 1;
$$;

-- ---------------------------------------------------------------------------
-- families
-- ---------------------------------------------------------------------------

-- Семью видно только её участникам.
drop policy if exists "families_select_member" on public.families;
create policy "families_select_member"
  on public.families for select
  to authenticated
  using (
    id = any (array(select family_id from public.family_members where user_id = auth.uid()))
  );

-- Создать семью может только авторизованный пользователь,
-- становясь её владельцем (см. RPC create_family).
drop policy if exists "families_insert_owner" on public.families;
create policy "families_insert_owner"
  on public.families for insert
  to authenticated
  with check (owner_id = auth.uid());

-- Редактирует и удаляет только владелец.
drop policy if exists "families_update_owner" on public.families;
create policy "families_update_owner"
  on public.families for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "families_delete_owner" on public.families;
create policy "families_delete_owner"
  on public.families for delete
  to authenticated
  using (owner_id = auth.uid());

-- ---------------------------------------------------------------------------
-- family_members
-- ---------------------------------------------------------------------------

drop policy if exists "members_select_same_family" on public.family_members;
create policy "members_select_same_family"
  on public.family_members for select
  to authenticated
  using (
    family_id = any (array(select family_id from public.family_members where user_id = auth.uid()))
  );

-- Владелец добавляет участников (через RPC join_family — там service-role,
-- либо напрямую при создании семьи владельцем).
drop policy if exists "members_insert_owner_or_self_on_create" on public.family_members;
create policy "members_insert_owner_or_self_on_create"
  on public.family_members for insert
  to authenticated
  with check (
    -- первый участник = владелец создаваемой семьи
    (
      user_id = auth.uid()
      and exists (
        select 1 from public.families f
        where f.id = family_id and f.owner_id = auth.uid()
      )
    )
    -- или владелец приглашает
    or exists (
      select 1 from public.families f
      where f.id = family_id and f.owner_id = auth.uid()
    )
  );

-- Владелец может удалять участников; участник может выйти сам.
drop policy if exists "members_delete_owner_or_self" on public.family_members;
create policy "members_delete_owner_or_self"
  on public.family_members for delete
  to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.families f
      where f.id = family_members.family_id and f.owner_id = auth.uid()
    )
  );

-- Владелец редактирует имена/роли; участник может менять своё display_name.
drop policy if exists "members_update" on public.family_members;
create policy "members_update"
  on public.family_members for update
  to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.families f
      where f.id = family_members.family_id and f.owner_id = auth.uid()
    )
  )
  with check (true);

-- ---------------------------------------------------------------------------
-- items
-- ---------------------------------------------------------------------------

drop policy if exists "items_select_same_family" on public.items;
create policy "items_select_same_family"
  on public.items for select
  to authenticated
  using (family_id = public.current_family_id());

-- Любой участник создаёт дело в своей семье, автор = он сам.
drop policy if exists "items_insert_member" on public.items;
create policy "items_insert_member"
  on public.items for insert
  to authenticated
  with check (
    family_id = public.current_family_id()
    and created_by = auth.uid()
  );

-- Любой участник редактирует дела семьи (MVP).
drop policy if exists "items_update_member" on public.items;
create policy "items_update_member"
  on public.items for update
  to authenticated
  using (family_id = public.current_family_id())
  with check (family_id = public.current_family_id());

-- Удаляет только владелец семьи.
drop policy if exists "items_delete_owner" on public.items;
create policy "items_delete_owner"
  on public.items for delete
  to authenticated
  using (
    exists (
      select 1 from public.families f
      where f.id = items.family_id and f.owner_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- budget_limits
-- ---------------------------------------------------------------------------

drop policy if exists "budget_select_same_family" on public.budget_limits;
create policy "budget_select_same_family"
  on public.budget_limits for select
  to authenticated
  using (family_id = public.current_family_id());

drop policy if exists "budget_insert_member" on public.budget_limits;
create policy "budget_insert_member"
  on public.budget_limits for insert
  to authenticated
  with check (family_id = public.current_family_id());

drop policy if exists "budget_update_member" on public.budget_limits;
create policy "budget_update_member"
  on public.budget_limits for update
  to authenticated
  using (family_id = public.current_family_id())
  with check (family_id = public.current_family_id());

drop policy if exists "budget_delete_member" on public.budget_limits;
create policy "budget_delete_member"
  on public.budget_limits for delete
  to authenticated
  using (family_id = public.current_family_id());

-- ---------------------------------------------------------------------------
-- RPC: создать семью (атомарно: family + владелец-участник)
-- ---------------------------------------------------------------------------

create or replace function public.create_family(family_name text, member_display_name text)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  new_family_id uuid;
  v_code text;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  -- один пользователь — одна семья (критерий 13 ТЗ)
  if public.current_family_id() is not null then
    raise exception 'уже состоит в семье';
  end if;

  loop
    v_code := upper(substr(md5(gen_random_uuid()::text), 1, 6));
    exit when not exists (select 1 from public.families where invite_code = v_code);
  end loop;

  insert into public.families (name, owner_id, invite_code)
  values (family_name, auth.uid(), v_code)
  returning id into new_family_id;

  insert into public.family_members (family_id, user_id, display_name, role)
  values (new_family_id, auth.uid(), member_display_name, 'owner');

  return new_family_id;
end;
$$;

revoke all on function public.create_family(text, text) from anon;

-- ---------------------------------------------------------------------------
-- RPC: вступить в семью по коду приглашения
-- ---------------------------------------------------------------------------

create or replace function public.join_family(code text, member_display_name text)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_family_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  if public.current_family_id() is not null then
    raise exception 'уже состоит в семье';
  end if;

  select id into v_family_id
  from public.families
  where invite_code = upper(trim(code));

  if v_family_id is null then
    raise exception 'код приглашения не найден';
  end if;

  insert into public.family_members (family_id, user_id, display_name, role)
  values (v_family_id, auth.uid(), member_display_name, 'member');

  return v_family_id;
end;
$$;

revoke all on function public.join_family(text, text) from anon;
