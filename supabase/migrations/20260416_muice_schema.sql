create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'commercial' check (role in ('super_admin','admin','gestionnaire','caissiere','commercial')),
  created_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  client_code text not null unique,
  full_name text not null,
  email text,
  phone text not null,
  address text,
  emergency_contact_name text,
  emergency_contact_phone text,
  validation_channel text not null default 'sms' check (validation_channel in ('sms','email')),
  account_status text not null default 'active' check (account_status in ('draft','active','blocked')),
  kyc_status text not null default 'pending' check (kyc_status in ('pending','validated','rejected')),
  photo_url text,
  cni_client_url text,
  cni_mandataire_url text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  transaction_type text not null check (transaction_type in ('deposit','withdrawal')),
  amount numeric(14,2) not null check (amount > 0),
  reference text not null unique,
  note text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.credit_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  requested_amount numeric(14,2) not null check (requested_amount > 0),
  monthly_rate numeric(6,2) not null,
  processing_fee numeric(14,2) not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  guarantor_name text not null,
  guarantor_cni_url text,
  location_plan_url text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  id integer primary key,
  monthly_credit_rate numeric(6,2) not null default 5,
  processing_fee_rate numeric(6,2) not null default 2,
  updated_at timestamptz not null default now()
);

insert into public.app_settings (id, monthly_credit_rate, processing_fee_rate)
values (1, 5, 2)
on conflict (id) do nothing;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_clients_touch_updated_at
before update on public.clients
for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.transactions enable row level security;
alter table public.credit_requests enable row level security;
alter table public.app_settings enable row level security;

create or replace function public.current_role()
returns text
language sql
stable
as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'commercial');
$$;

create policy "authenticated users read profiles"
  on public.profiles for select to authenticated using (true);

create policy "authenticated users read clients"
  on public.clients for select to authenticated using (true);

create policy "commercial admin create clients"
  on public.clients for insert to authenticated
  with check (public.current_role() in ('commercial','admin','super_admin'));

create policy "commercial admin update clients"
  on public.clients for update to authenticated
  using (public.current_role() in ('commercial','admin','super_admin','gestionnaire','caissiere'));

create policy "caissiere admin read transactions"
  on public.transactions for select to authenticated using (true);

create policy "caissiere admin create transactions"
  on public.transactions for insert to authenticated
  with check (public.current_role() in ('caissiere','admin','super_admin'));

create policy "read credit requests"
  on public.credit_requests for select to authenticated using (true);

create policy "create credit requests"
  on public.credit_requests for insert to authenticated
  with check (public.current_role() in ('gestionnaire','admin','super_admin'));

create policy "update credit requests"
  on public.credit_requests for update to authenticated
  using (public.current_role() in ('gestionnaire','admin','super_admin'));

create policy "read app settings"
  on public.app_settings for select to authenticated using (true);

create policy "super admin update settings"
  on public.app_settings for all to authenticated
  using (public.current_role() = 'super_admin')
  with check (public.current_role() = 'super_admin');


insert into storage.buckets (id, name, public)
values ('kyc-documents', 'kyc-documents', true)
on conflict (id) do nothing;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'public can read kyc documents') then
    create policy "public can read kyc documents" on storage.objects for select to public using (bucket_id = 'kyc-documents');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'authenticated can upload kyc documents') then
    create policy "authenticated can upload kyc documents" on storage.objects for insert to authenticated with check (bucket_id = 'kyc-documents');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'authenticated can update kyc documents') then
    create policy "authenticated can update kyc documents" on storage.objects for update to authenticated using (bucket_id = 'kyc-documents');
  end if;
end $$;
