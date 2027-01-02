-- 0008: срочные дела.
-- Флаг is_urgent доступен всем участникам семьи: новых RLS-политик не требуется,
-- UPDATE items уже разрешён политикой items_update_member (0002_rls.sql).
-- NOT NULL DEFAULT false: существующие дела остаются несрочными.

alter table public.items
  add column if not exists is_urgent boolean not null default false;

comment on column public.items.is_urgent is
  'Срочное дело: показывается выше остальных на «Полке» и «Сегодня».';
