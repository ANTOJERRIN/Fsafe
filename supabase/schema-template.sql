-- Template: review before running in the Supabase SQL editor on a new project.
-- These tables deliberately exclude raw SMS, email and offer text.
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  module text not null check (module in ('sms', 'email', 'internship')),
  summary text not null check (length(summary) <= 500),
  risk_level text not null check (risk_level in ('Low', 'Medium', 'High')),
  created_at timestamptz not null default now()
);
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null check (length(category) <= 100),
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  score integer not null check (score >= 0),
  total integer not null check (total > 0 and score <= total),
  created_at timestamptz not null default now()
);
create table if not exists public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label text not null check (length(label) between 1 and 100),
  phone text not null check (length(phone) between 1 and 40),
  description text not null default '' check (length(description) <= 500),
  created_at timestamptz not null default now()
);

-- Explicit privileges and ownership restrictions apply independently.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.activities, public.quiz_attempts, public.emergency_contacts to authenticated;
alter table public.activities enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.emergency_contacts enable row level security;

-- Run once on a fresh project. All commands are owner-restricted, including updates.
create policy activities_owner on public.activities for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy quiz_attempts_owner on public.quiz_attempts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy emergency_contacts_owner on public.emergency_contacts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index if not exists activities_user_created_idx on public.activities (user_id, created_at desc);
create index if not exists quiz_attempts_user_created_idx on public.quiz_attempts (user_id, created_at desc);
create index if not exists emergency_contacts_user_idx on public.emergency_contacts (user_id);
