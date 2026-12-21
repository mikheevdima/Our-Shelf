-- 0003: Этап 1 «Семья» — RPC для приглашения, удаления и выхода.
--
-- Важно: join_family / rotate_invite_code и т.п. объявлены SECURITY DEFINER,
-- поэтому поиск семьи по invite_code внутри них не упирается в RLS
-- (в 0002 join_family был SECURITY INVOKER и не мог найти чужую семью).
-- Прямая выборка families остаётся закрытой для не-участников (критерий 10 ТЗ).

-- ---------------------------------------------------------------------------
-- join_family: SECURITY DEFINER (см. комментарий выше), остальная логика та же
-- ---------------------------------------------------------------------------

create or replace function public.join_family(code text, member_display_name text)
returns uuid
language plpgsql
security definer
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

-- ---------------------------------------------------------------------------
-- RPC: предпросмотр семьи по коду приглашения (для формы входа по коду).
-- Возвращает только название и число участников — приватные поля не раскрываются.
-- ---------------------------------------------------------------------------

create or replace function public.preview_family_by_invite(code text)
returns table (family_name text, member_count int)
language sql
stable
security definer
set search_path = public
as $$
  select f.name,
         (select count(*)::int from public.family_members m where m.family_id = f.id)
  from public.families f
  where f.invite_code = upper(trim(coalesce(code, '')))
  limit 1;
$$;

revoke all on function public.preview_family_by_invite(text) from anon;

-- ---------------------------------------------------------------------------
-- RPC: сгенерировать новый код приглашения (только владелец)
-- ---------------------------------------------------------------------------

create or replace function public.rotate_invite_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_family_id uuid;
  v_code text;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select id into v_family_id
  from public.families
  where owner_id = auth.uid();

  if v_family_id is null then
    raise exception 'вы не являетесь владельцем семьи';
  end if;

  loop
    v_code := upper(substr(md5(gen_random_uuid()::text), 1, 6));
    exit when not exists (select 1 from public.families where invite_code = v_code);
  end loop;

  update public.families set invite_code = v_code where id = v_family_id;
  return v_code;
end;
$$;

revoke all on function public.rotate_invite_code() from anon;

-- ---------------------------------------------------------------------------
-- RPC: удалить участника из семьи (только владелец; владельца удалить нельзя)
-- ---------------------------------------------------------------------------

create or replace function public.remove_member(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_family_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select id into v_family_id
  from public.families
  where owner_id = auth.uid();

  if v_family_id is null then
    raise exception 'вы не являетесь владельцем семьи';
  end if;

  if target_user_id = auth.uid() then
    raise exception 'нельзя удалить самого себя — выйдите из семьи';
  end if;

  delete from public.family_members
  where family_id = v_family_id and user_id = target_user_id;
end;
$$;

revoke all on function public.remove_member(uuid) from anon;

-- ---------------------------------------------------------------------------
-- RPC: выйти из семьи (участник; владелец не может выйти без передачи семьи —
-- в MVP владелец просто удаляет семью вместе с собой? Нет: при выходе
-- последнего участника семья остаётся за владельцем, а если выходит владелец —
-- ошибка, пусть передаёт или удаляет семью. Для MVP: выход разрешён всем,
-- кроме единственного участника-владельца (он может только удалить семью).
-- ---------------------------------------------------------------------------

create or replace function public.leave_family()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_family_id uuid;
  v_is_owner boolean;
  v_other_members int;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select family_id into v_family_id from public.family_members where user_id = auth.uid();
  if v_family_id is null then
    raise exception 'вы не состоите в семье';
  end if;

  select exists(select 1 from public.families where id = v_family_id and owner_id = auth.uid())
    into v_is_owner;

  if v_is_owner then
    select count(*) into v_other_members
    from public.family_members
    where family_id = v_family_id and user_id <> auth.uid();

    if v_other_members > 0 then
      raise exception 'владелец не может выйти из семьи с участниками — удалите участников или семью';
    end if;

    -- единственный участник-владелец: удаляем семью каскадом
    delete from public.families where id = v_family_id;
    return;
  end if;

  delete from public.family_members
  where family_id = v_family_id and user_id = auth.uid();
end;
$$;

revoke all on function public.leave_family() from anon;

-- ---------------------------------------------------------------------------
-- RPC: переименовать семью (только владелец)
-- ---------------------------------------------------------------------------

create or replace function public.rename_family(new_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  if trim(coalesce(new_name, '')) = '' then
    raise exception 'название не может быть пустым';
  end if;

  update public.families
  set name = trim(new_name)
  where owner_id = auth.uid();
end;
$$;

revoke all on function public.rename_family(text) from anon;
