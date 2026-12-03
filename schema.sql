-- Jalankan seluruh isi file ini di Supabase Dashboard > SQL Editor > New query.
-- Kunci service_role tidak diperlukan dan tidak boleh dimasukkan ke aplikasi.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nama text not null default '',
  jurusan text,
  semester integer
);

create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mentor_id text not null,
  slot text not null,
  created_at timestamptz not null default now(),
  unique (mentor_id, slot)
);

alter table public.profiles enable row level security;
alter table public.user_state enable row level security;
alter table public.bookings enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "user_state_select_own" on public.user_state;
create policy "user_state_select_own" on public.user_state
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "user_state_insert_own" on public.user_state;
create policy "user_state_insert_own" on public.user_state
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "user_state_update_own" on public.user_state;
create policy "user_state_update_own" on public.user_state
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
drop policy if exists "user_state_delete_own" on public.user_state;
create policy "user_state_delete_own" on public.user_state
  for delete to authenticated using (user_id = (select auth.uid()));

-- Semua pengguna login boleh melihat mentor dan slot yang sudah terisi,
-- tetapi tidak dapat membaca user_id pemesan.
drop policy if exists "bookings_read_slots" on public.bookings;
create policy "bookings_read_slots" on public.bookings
  for select to authenticated using (true);
drop policy if exists "bookings_insert_own" on public.bookings;
create policy "bookings_insert_own" on public.bookings
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "bookings_update_own" on public.bookings;
create policy "bookings_update_own" on public.bookings
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
drop policy if exists "bookings_delete_own" on public.bookings;
create policy "bookings_delete_own" on public.bookings
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.profiles from public, anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
revoke all on public.user_state from public, anon, authenticated;
grant select, insert, update, delete on public.user_state to authenticated;
revoke all on public.bookings from public, anon, authenticated;
grant select (mentor_id, slot) on public.bookings to authenticated;
grant insert (user_id, mentor_id, slot) on public.bookings to authenticated;
grant update (mentor_id, slot) on public.bookings to authenticated;
grant delete on public.bookings to authenticated;

-- Tampilan ini membatasi daftar booking ke pemilik sesi. Kolom user_id tidak
-- diberikan ke pengguna lain; data pemesan hanya dapat diproses lewat alur mentor tepercaya.
create or replace view public.my_bookings
with (security_invoker = false, security_barrier = true)
as
  select id, mentor_id, slot, created_at
  from public.bookings
  where user_id = (select auth.uid());

revoke all on public.my_bookings from public, anon, authenticated;
grant select on public.my_bookings to authenticated;

-- mentor_id untuk slot harus berupa UUID akun Auth mentor yang dituju.
-- Hanya akun mentor tersebut yang dapat melihat identitas pemesan pada view ini.
create or replace view public.mentor_bookings
with (security_invoker = false, security_barrier = true)
as
  select
    bookings.id,
    bookings.mentor_id,
    bookings.slot,
    bookings.user_id,
    coalesce(profiles.nama, '') as nama,
    bookings.created_at
  from public.bookings
  left join public.profiles on profiles.user_id = bookings.user_id
  where bookings.mentor_id = (select auth.uid())::text;

revoke all on public.mentor_bookings from public, anon, authenticated;
grant select on public.mentor_bookings to authenticated;
