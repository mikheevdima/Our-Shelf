# Наша полка (MVP)

Семейное приложение: потребности, дела, покупки и события на общей «полке».
Полное ТЗ — в [docs/spec.md](docs/spec.md).

## Стек

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (Auth magic link, Postgres, RLS) · Vercel.

## Быстрый старт

1. Создайте проект на [supabase.com](https://supabase.com).
2. Выполните миграции из `supabase/migrations/` по порядку (SQL Editor или `supabase db push`).
3. В Auth → URL Configuration задайте Site URL и добавьте `http://localhost:3000/auth/callback` (и прод-домен) в Redirect URLs; включите провайдер Email (magic link).
4. Скопируйте `.env.example` → `.env.local`, заполните URL и anon key (Project Settings → API).
5. `npm install && npm run dev`

> **Почта:** без кастомного SMTP Supabase шлёт письма только адресам команды проекта и не чаще 2 в час. Для теста с произвольными адресами подключите свой SMTP (Authentication → Emails).

## Структура

- `src/app` — маршруты App Router: `/login`, `/onboarding`, `/` (Полка), `/today`, `/budget`, `/family`; `actions.ts` — server actions.
- `src/middleware.ts` — обновление сессии + редиректы (не авторизован → `/login`, без семьи → `/onboarding`).
- `src/lib/supabase` — клиенты SSR/browser/middleware.
- `supabase/migrations` — схема БД и политики RLS (данные изолированы по семье):
  - `0001_init.sql` — таблицы `families`, `family_members`, `items`, `budget_limits`;
  - `0002_rls.sql` — RLS-политики, хелпер `current_family_id()`, RPC `create_family` / `join_family`;
  - `0003_family.sql` — RPC семьи: `join_family` (SECURITY DEFINER), `preview_family_by_invite`, `rotate_invite_code`, `remove_member`, `leave_family`, `rename_family`;
  - `0004_fix_rls.sql` — select-политики без рекурсии, update-политики без эскалации роли, unique-индекс «один пользователь — одна семья»;
  - `0005_create_family_definer.sql` — `create_family` переведена в SECURITY DEFINER.

## Деплой

- Vercel, автодеплой из GitHub (`main`). Продакшен: <https://our-shelf-alpha.vercel.app>.
- Переменные `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY` должны быть заданы в проекте Vercel **до сборки**.
- В Supabase Auth Site URL и Redirect URLs должны включать прод-домен, иначе magic link не работает.

## Архитектурные заметки (грабли)

- **Middleware только в `src/`.** При `src/app` Next.js 14 ищет middleware рядом с `app` (`src/middleware.ts`); файл в корне проекта молча игнорируется, и авторизация не работает.
- **RPC создания/вступления в семью — SECURITY DEFINER.** Под RLS создатель не видит свою семью до появления членства: `INSERT ... RETURNING` и политики с `exists (select 1 from families ...)` блокируются. Проверки авторизации (`auth.uid()`, «один пользователь — одна семья») выполняются внутри функций.
- **Редиректы middleware несут куки сессии.** Иначе браузер сохраняет старый refresh-токен, и Supabase отзывает сессию при повторном использовании (reuse detection).
- **Server actions вызывают `supabase.auth.getUser()` перед RPC.** Это обновляет протухший токен и даёт понятную ошибку «Нужно войти» вместо запроса под anon.
- **Один пользователь — одна семья** гарантируется unique-индексом `family_members_user_unique` и проверками в RPC.

## Этапы (см. ТЗ, раздел 10)

- [x] **Этап 0. Каркас**: Next.js + Supabase, auth magic link, миграции, RLS, layout с нижней навигацией.
- [x] **Этап 1. Семья**: создание семьи, код приглашения (копирование, перевыпуск), вступление по коду, список участников, удаление участника (владелец), выход из семьи, переименование семьи. Миграции `0003_family.sql`, `0004_fix_rls.sql`, `0005_create_family_definer.sql`.
- [ ] Этап 2. Полка: CRUD items, быстрое добавление, фильтры, карточка.
- [ ] Этап 3. Сегодня и нагрузка.
- [ ] Этап 4. Бюджет.
- [ ] Этап 5. Полировка (PWA-манифест уже добавлен заготовкой).

## Проверка вручную (Этап 0)

1. Открыть `/` → редирект на `/login`.
2. Ввести email → получить письмо → войти → редирект на `/onboarding`.
3. Создать семью → попасть на «Полку» (пустая), увидеть код приглашения во вкладке «Семья».
4. `npm run build` проходит без ошибок TypeScript.

## Проверка вручную (Этап 1 — DoD: два аккаунта видят одну семью)

> Для второго аккаунта нужен email, доступный для доставки писем: адрес команды Supabase или свой SMTP (см. «Быстрый старт»).

1. Аккаунт A: создать семью → «Семья»: скопировать код приглашения, при желании перевыпустить («Новый код»), переименовать семью.
2. Аккаунт B (другой email): войти → онбординг → «Вступить по коду» → ввести код A и имя → попадает в семью A; на «Полке» и «Семье» видит название семьи A и двух участников.
3. Аккаунт A видит B в списке участников и может удалить его (с подтверждением).
4. Аккаунт B нажимает «Выйти из семьи» → возвращается на онбординг, данные семьи A ему больше недоступны (RLS).
5. Повторное вступление/создание семьи вторым аккаунтом, уже состоящим в семье, отклоняется («Вы уже состоите в семье»).
6. Попытка входа по несуществующему коду даёт понятную ошибку.
7. Миграции `0003`–`0005` применены (`join_family` и `create_family` — SECURITY DEFINER, добавлены RPC управления семьёй, unique-индекс членства).