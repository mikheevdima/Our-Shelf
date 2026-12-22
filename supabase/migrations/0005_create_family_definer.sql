-- 0005: create_family — SECURITY DEFINER (как join_family в 0003).
--
-- SECURITY INVOKER не работал: INSERT ... RETURNING в families требует,
-- чтобы новая строка проходила SELECT-политику families_select_member
-- (id = current_family_id()), а создатель ещё не участник семьи и не видит
-- её. Insert в family_members падал по той же причине: его with check
-- делает exists (select 1 from families ...), невидимый без членства.
-- DEFINER обходит RLS внутри функции; проверки авторизации остаются внутри.

create or replace function public.create_family(family_name text, member_display_name text)
returns uuid
language plpgsql
security definer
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