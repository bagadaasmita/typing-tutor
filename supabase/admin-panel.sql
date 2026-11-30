-- Run this in Supabase SQL Editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'student' check (role in ('student', 'admin')),
  status text not null default 'active' check (status in ('active', 'disabled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.english_lessons (
  id bigint generated always as identity primary key,
  title text not null,
  level text not null,
  text text not null,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.gujarati_lessons (
  id bigint generated always as identity primary key,
  title text not null,
  level text not null,
  gu text not null,
  roman text not null,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.exams (
  id bigint generated always as identity primary key,
  name text not null,
  subtitle text not null,
  language text not null,
  speed text,
  duration text,
  marks text,
  passing text,
  description text not null,
  passage text not null,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.english_lessons enable row level security;
alter table public.gujarati_lessons enable row level security;
alter table public.exams enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and status = 'active'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    'student',
    'active'
  )
  on conflict (id) do update
  set
    full_name = excluded.full_name,
    phone = excluded.phone;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "admins update profiles" on public.profiles;
create policy "admins update profiles"
on public.profiles for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "public read active English lessons" on public.english_lessons;
create policy "public read active English lessons"
on public.english_lessons for select
to anon, authenticated
using (is_active or public.is_admin());

drop policy if exists "admins manage English lessons" on public.english_lessons;
create policy "admins manage English lessons"
on public.english_lessons for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "public read active Gujarati lessons" on public.gujarati_lessons;
create policy "public read active Gujarati lessons"
on public.gujarati_lessons for select
to anon, authenticated
using (is_active or public.is_admin());

drop policy if exists "admins manage Gujarati lessons" on public.gujarati_lessons;
create policy "admins manage Gujarati lessons"
on public.gujarati_lessons for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "public read active exams" on public.exams;
create policy "public read active exams"
on public.exams for select
to anon, authenticated
using (is_active or public.is_admin());

drop policy if exists "admins manage exams" on public.exams;
create policy "admins manage exams"
on public.exams for all
to authenticated
using (public.is_admin())
with check (public.is_admin());
