-- 0001: таблицы MVP «Наша полка» (см. docs/spec.md, раздел 7)

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users (id),
  invite_code text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists public.family_members (
  family_id uuid not null references public.families (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null,
  role text not null check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (family_id, user_id)
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  title text not null,
  note text,
  type text not null check (type in ('purchase', 'task', 'event')),
  status text not null default 'new'
    check (status in ('new', 'planned', 'in_progress', 'done', 'archived')),
  created_by uuid not null references auth.users (id),
  assignee_id uuid references auth.users (id),
  due_at timestamptz,
  category text,
  estimated_cost numeric(10, 2),
  actual_cost numeric(10, 2),
  effort_minutes int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.budget_limits (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  category text not null,
  month date not null,
  limit_amount numeric(10, 2) not null,
  unique (family_id, category, month)
);

create index if not exists items_family_status_idx on public.items (family_id, status);
create index if not exists items_family_due_idx on public.items (family_id, due_at);
create index if not exists family_members_user_idx on public.family_members (user_id);

-- updated_at для items
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();
