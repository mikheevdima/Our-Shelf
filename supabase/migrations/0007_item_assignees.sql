-- 0007: несколько ответственных на дело.
-- Заменяем items.assignee_id на таблицу связей item_assignees (many-to-many).

create table if not exists public.item_assignees (
  item_id uuid not null references public.items (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (item_id, user_id)
);

create index if not exists item_assignees_user_idx on public.item_assignees (user_id);

alter table public.item_assignees enable row level security;

drop policy if exists "item_assignees_select_same_family" on public.item_assignees;
create policy "item_assignees_select_same_family"
  on public.item_assignees for select
  to authenticated
  using (
    exists (
      select 1 from public.items i
      where i.id = item_assignees.item_id
        and i.family_id = public.current_family_id()
    )
  );

drop policy if exists "item_assignees_insert_member" on public.item_assignees;
create policy "item_assignees_insert_member"
  on public.item_assignees for insert
  to authenticated
  with check (
    exists (
      select 1 from public.family_members m
      join public.items i on i.family_id = m.family_id
      where i.id = item_assignees.item_id
        and m.user_id = auth.uid()
        and m.family_id = public.current_family_id()
    )
    and exists (
      select 1 from public.family_members m2
      join public.items i2 on i2.family_id = m2.family_id
      where i2.id = item_assignees.item_id
        and m2.user_id = item_assignees.user_id
    )
  );

drop policy if exists "item_assignees_delete_member" on public.item_assignees;
create policy "item_assignees_delete_member"
  on public.item_assignees for delete
  to authenticated
  using (
    exists (
      select 1 from public.items i
      where i.id = item_assignees.item_id
        and i.family_id = public.current_family_id()
    )
  );

-- Переносим существующих ответственных.
insert into public.item_assignees (item_id, user_id)
select id, assignee_id from public.items where assignee_id is not null
on conflict do nothing;

alter table public.items drop column if exists assignee_id;

-- Атомарная замена списка ответственных (проверки внутри функции).
create or replace function public.set_item_assignees(p_item_id uuid, p_user_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_family_id uuid;
  v_user_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select family_id into v_family_id
  from public.items
  where id = p_item_id;

  if v_family_id is null or public.current_family_id() is null
     or v_family_id <> public.current_family_id() then
    raise exception 'дело не найдено или недоступно';
  end if;

  foreach v_user_id in array coalesce(p_user_ids, array[]::uuid[]) loop
    if not exists (
      select 1 from public.family_members
      where family_id = v_family_id and user_id = v_user_id
    ) then
      raise exception 'ответственный должен быть участником семьи';
    end if;
  end loop;

  delete from public.item_assignees where item_id = p_item_id;

  if p_user_ids is not null then
    insert into public.item_assignees (item_id, user_id)
    select p_item_id, u from unnest(p_user_ids) as u
    on conflict do nothing;
  end if;
end;
$$;

revoke all on function public.set_item_assignees(uuid, uuid[]) from anon;
