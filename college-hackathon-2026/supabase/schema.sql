-- Run this entire script in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.registrations (
 id uuid primary key default gen_random_uuid(),
 team_id text unique not null,
 full_name text not null,
 email text not null,
 phone text not null,
 college text not null,
 department text,
 year text,
 team_name text not null,
 team_size integer not null check(team_size between 1 and 5),
 member_names text,
 theme text not null,
 main_track text,
 sub_track text,
 project_title text,
 project_description text,
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create table if not exists public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create table if not exists public.evaluations (
 id uuid primary key default gen_random_uuid(),
 registration_id uuid not null references public.registrations(id) on delete cascade,
 judge_id uuid references auth.users(id),
 innovation integer not null check(innovation between 1 and 10),
 technical integer not null check(technical between 1 and 10),
 impact integer not null check(impact between 1 and 10),
 presentation integer not null check(presentation between 1 and 10),
 feedback text,
 created_at timestamptz not null default now()
);
alter table public.registrations enable row level security;
alter table public.admin_users enable row level security;
alter table public.evaluations enable row level security;
-- Public can submit registrations, but cannot read or modify registration data.
create policy "Anyone can register" on public.registrations for insert to anon, authenticated with check (true);
-- Admins can read and update registrations.
create policy "Admins read registrations" on public.registrations for select to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "Admins update registrations" on public.registrations for update to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid())) with check (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "Admins read admin list" on public.admin_users for select to authenticated using (user_id=auth.uid());
create policy "Admins manage evaluations" on public.evaluations for all to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid())) with check (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));

-- Migration for existing databases: add dedicated cascading track columns.
alter table public.registrations add column if not exists main_track text;
alter table public.registrations add column if not exists sub_track text;
