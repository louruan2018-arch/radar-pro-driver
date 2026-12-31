-- Radar Pro Driver: esquema inicial do banco Supabase.
-- Execute no SQL Editor de um projeto Supabase novo.
-- Todas as tabelas expostas usam RLS; nunca coloque service_role no aplicativo.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  city text not null,
  professional_type text not null check (professional_type in ('Motoboy', 'Motorista de carro')),
  vehicle text,
  plate text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  publisher_id uuid not null references auth.users(id) on delete cascade,
  professional_type text not null check (professional_type in ('Motoboy', 'Motorista de carro')),
  title text not null check (char_length(title) between 4 and 100),
  description text not null check (char_length(description) between 10 and 2000),
  city text not null,
  pay_amount numeric(10,2) check (pay_amount is null or pay_amount >= 0),
  status text not null default 'open' check (status in ('open', 'closed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  applicant_id uuid not null references auth.users(id) on delete cascade,
  message text check (message is null or char_length(message) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (opportunity_id, applicant_id)
);

create index if not exists opportunities_search_idx
  on public.opportunities (professional_type, city, status, created_at desc);
create index if not exists applications_applicant_idx
  on public.applications (applicant_id, created_at desc);
create index if not exists applications_opportunity_idx
  on public.applications (opportunity_id, created_at desc);
create index if not exists opportunities_publisher_idx
  on public.opportunities (publisher_id);

alter table public.profiles enable row level security;
alter table public.opportunities enable row level security;
alter table public.applications enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "opportunities_read_open" on public.opportunities;
create policy "opportunities_read_open" on public.opportunities
  for select to authenticated using (status = 'open' or publisher_id = (select auth.uid()));
drop policy if exists "opportunities_create_own" on public.opportunities;
create policy "opportunities_create_own" on public.opportunities
  for insert to authenticated with check (publisher_id = (select auth.uid()));
drop policy if exists "opportunities_update_own" on public.opportunities;
create policy "opportunities_update_own" on public.opportunities
  for update to authenticated using (publisher_id = (select auth.uid()))
  with check (publisher_id = (select auth.uid()));
drop policy if exists "opportunities_delete_own" on public.opportunities;
create policy "opportunities_delete_own" on public.opportunities
  for delete to authenticated using (publisher_id = (select auth.uid()));

drop policy if exists "applications_read_participant" on public.applications;
create policy "applications_read_participant" on public.applications
  for select to authenticated using (
    applicant_id = (select auth.uid())
    or exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id and o.publisher_id = (select auth.uid())
    )
  );
drop policy if exists "applications_create_own" on public.applications;
create policy "applications_create_own" on public.applications
  for insert to authenticated with check (
    applicant_id = (select auth.uid())
    and exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id
        and o.status = 'open'
        and o.publisher_id <> (select auth.uid())
        and o.professional_type = (
          select p.professional_type from public.profiles p where p.id = (select auth.uid())
        )
    )
  );
drop policy if exists "applications_withdraw_own" on public.applications;
drop policy if exists "publishers_review_applications" on public.applications;
drop policy if exists "applications_update_participant" on public.applications;
create policy "applications_update_participant" on public.applications
  for update to authenticated
  using (
    (applicant_id = (select auth.uid()) and status = 'pending')
    or exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id and o.publisher_id = (select auth.uid())
    )
  )
  with check (
    (applicant_id = (select auth.uid()) and status = 'withdrawn')
    or (
      status in ('accepted', 'rejected', 'pending', 'withdrawn')
      and exists (
        select 1 from public.opportunities o
        where o.id = opportunity_id and o.publisher_id = (select auth.uid())
      )
    )
  );

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.opportunities to authenticated;
grant select, insert, update on public.applications to authenticated;

-- Nota: o app deve usar apenas a publishable/anon key e a sessão do usuário.
-- Nunca inclua a service_role key no APK ou em variáveis EXPO_PUBLIC_*.
