-- Watchie Station: online database setup for Supabase.
-- How to use: Supabase > SQL Editor > New query > paste ALL of this > Run.
-- Before running, change the email on the last lines to the email you will sign in with.
-- Safe to run again: it only creates what is missing and refreshes the rules.

-- 1) Tables -------------------------------------------------------------
create table if not exists public.staff (
  email text primary key,
  name  text not null default '',
  role  text not null default 'staff' check (role in ('owner','staff'))
);
create table if not exists public.shop (      -- what customers see: products, photos, shop settings (no cost prices)
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.office (    -- private: orders, stock, buyers, purchases, cost prices
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2) Helpers ------------------------------------------------------------
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where lower(email) = lower(coalesce(auth.jwt() ->> 'email','')));
$$;
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where lower(email) = lower(coalesce(auth.jwt() ->> 'email','')) and role = 'owner');
$$;
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

drop trigger if exists shop_touch on public.shop;
create trigger shop_touch before insert or update on public.shop for each row execute function public.touch_updated_at();
drop trigger if exists office_touch on public.office;
create trigger office_touch before insert or update on public.office for each row execute function public.touch_updated_at();

-- 3) Row level security: who can read and write ---------------------------
alter table public.staff  enable row level security;
alter table public.shop   enable row level security;
alter table public.office enable row level security;

drop policy if exists "staff read own or owner" on public.staff;
create policy "staff read own or owner" on public.staff for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email','')) or public.is_owner());
drop policy if exists "owner manages staff" on public.staff;
create policy "owner manages staff" on public.staff for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

drop policy if exists "anyone reads shop" on public.shop;
create policy "anyone reads shop" on public.shop for select to anon, authenticated using (true);
drop policy if exists "staff write shop" on public.shop;
create policy "staff write shop" on public.shop for insert to authenticated with check (public.is_staff());
drop policy if exists "staff update shop" on public.shop;
create policy "staff update shop" on public.shop for update to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "staff read office" on public.office;
create policy "staff read office" on public.office for select to authenticated using (public.is_staff());
drop policy if exists "staff write office" on public.office;
create policy "staff write office" on public.office for insert to authenticated with check (public.is_staff());
drop policy if exists "staff update office" on public.office;
create policy "staff update office" on public.office for update to authenticated using (public.is_staff()) with check (public.is_staff());

-- 4) Photo storage: everyone can view, only staff can upload ----------------
insert into storage.buckets (id, name, public) values ('photos','photos', true)
  on conflict (id) do update set public = true;

drop policy if exists "staff upload photos" on storage.objects;
create policy "staff upload photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and public.is_staff());
drop policy if exists "staff change photos" on storage.objects;
create policy "staff change photos" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and public.is_staff()) with check (bucket_id = 'photos' and public.is_staff());
drop policy if exists "staff delete photos" on storage.objects;
create policy "staff delete photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and public.is_staff());

-- 5) You, the owner. CHANGE THIS EMAIL to the one you sign in with. ----------
insert into public.staff (email, name, role)
values ('your-email@example.com', 'Watchie Station', 'owner')
on conflict (email) do update set role = 'owner', name = excluded.name;

-- To add a staff member later:
--   1. Authentication > Users > Add user > Create new user (their email + a password, tick "Auto Confirm User").
--   2. Run:  insert into public.staff (email, name, role) values ('their-email@example.com', 'Their name', 'staff');
