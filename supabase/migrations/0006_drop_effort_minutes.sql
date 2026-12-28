-- 0006: убрана оценка времени задач (effort_minutes).
-- Поле удалено из интерфейса, server actions, выборок и экрана «Нагрузка».
-- Данные оценок времени при применении миграции удаляются.

alter table public.items drop column if exists effort_minutes;
