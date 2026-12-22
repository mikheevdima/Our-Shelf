-- 0004: фиксы RLS по ревью этапа 1.
-- 1) select-политики families/family_members ссылались на family_members
--    напрямую и уходили в бесконечную рекурсию политик;
-- 2) members_update с with check (true) позволял участнику перенести себя
--    в чужую семью и назначить себе role = 'owner';
-- 3) «один пользователь — одна семья» проверялось только в RPC и обходилось
--    прямыми INSERT и гонками параллельных вызовов.

-- ---------------------------------------------------------------------------
-- 1. Select-политики через SECURITY DEFINER-хелпер (без рекурсии)
-- ---------------------------------------------------------------------------

drop policy if exists "families_select_member" on public.families;
create policy "families_select_member"
  on public.families for select
  to authenticated
  using (id = public.current_family_id());

drop policy if exists "members_select_same_family" on public.family_members;
create policy "members_select_same_family"
  on public.family_members for select
  to authenticated
  using (family_id = public.current_family_id());

-- ---------------------------------------------------------------------------
-- 2. Update-политики: участник меняет только своё имя, владелец — строки
--    своей семьи, но не переносит участников в чужие семьи
-- ---------------------------------------------------------------------------

drop policy if exists "members_update" on public.family_members;

create policy "members_update_owner"
  on public.family_members for update
  to authenticated
  using (
    exists (
      select 1 from public.families f
      where f.id = family_members.family_id and f.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.families f
      where f.id = family_members.family_id and f.owner_id = auth.uid()
    )
  );

create policy "members_update_self"
  on public.family_members for update
  to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and family_id = public.current_family_id()
    and role = 'member'
  );

-- ---------------------------------------------------------------------------
-- 3. Одно членство на пользователя — на уровне схемы.
--    Если в базе уже есть дубликаты user_id, индекс не создастся:
--    сначала удалите лишние строки, оставив по одной на пользователя.
-- ---------------------------------------------------------------------------

create unique index if not exists family_members_user_unique
  on public.family_members (user_id);
