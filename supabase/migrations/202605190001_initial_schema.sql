create extension if not exists pgcrypto;

create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null,
  name text not null,
  color text not null,
  position integer not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null,
  section_id uuid references public.sections(id) on delete set null,
  title text not null,
  notes text not null default '',
  due_date date,
  is_important boolean not null default false,
  is_urgent boolean not null default false,
  is_pinned boolean not null default false,
  is_completed boolean not null default false,
  completed_at timestamptz,
  position integer not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sections_workspace_position_idx
  on public.sections (workspace_id, position)
  where deleted_at is null;

create index if not exists todos_workspace_open_position_idx
  on public.todos (workspace_id, is_completed, position)
  where deleted_at is null;

create index if not exists todos_workspace_due_idx
  on public.todos (workspace_id, due_date)
  where deleted_at is null;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists sections_touch_updated_at on public.sections;
create trigger sections_touch_updated_at
before update on public.sections
for each row execute function public.touch_updated_at();

drop trigger if exists todos_touch_updated_at on public.todos;
create trigger todos_touch_updated_at
before update on public.todos
for each row execute function public.touch_updated_at();

-- This app intentionally avoids browser-side Supabase access.
-- Vercel API functions validate SYNC_KEY, then use SUPABASE_SERVICE_ROLE_KEY
-- server-side and scope every query by SYNC_WORKSPACE_ID.
