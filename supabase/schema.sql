-- NNK Ναυτικό Νοσοκομείο Κρήτης
-- Initial schema for public site, patient portal, and staff tools.
-- Apply in the Supabase SQL editor or via the CLI after `supabase init`.

create extension if not exists "pgcrypto";

create schema if not exists private;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('patient', 'doctor', 'admin');
  end if;
  if not exists (select 1 from pg_type where typname = 'appointment_status') then
    create type public.appointment_status as enum (
      'pending',
      'confirmed',
      'cancelled',
      'completed'
    );
  end if;
  if not exists (select 1 from pg_type where typname = 'department_sector') then
    create type public.department_sector as enum (
      'surgical',
      'pathology',
      'laboratory',
      'dental',
      'emergency',
      'outpatient'
    );
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Core identity
-- public.users is a 1:1 projection of auth.users. Role lives here, never in
-- raw_user_meta_data (that claim is user-editable).
-- ---------------------------------------------------------------------------

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'patient',
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references public.users (id) on delete cascade,
  full_name text not null default '',
  amka text,
  phone text,
  dob date,
  rank_or_status text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_amka_format check (
    amka is null or amka ~ '^\d{11}$'
  )
);

create unique index if not exists profiles_amka_key
  on public.profiles (amka)
  where amka is not null;

-- ---------------------------------------------------------------------------
-- Public catalog
-- ---------------------------------------------------------------------------

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  location_floor text,
  slug text not null unique,
  sector public.department_sector not null default 'outpatient',
  phone text,
  visiting_notes text,
  is_bookable boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users (id) on delete set null,
  department_id uuid not null references public.departments (id) on delete restrict,
  specialty text not null,
  bio text not null default '',
  full_name text not null,
  rank_title text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists doctors_department_id_idx on public.doctors (department_id);
create index if not exists doctors_user_id_idx on public.doctors (user_id);

create table if not exists public.doctor_schedules (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  slot_minutes smallint not null default 20,
  constraint doctor_schedules_window check (end_time > start_time)
);

create index if not exists doctor_schedules_doctor_id_idx on public.doctor_schedules (doctor_id);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  published_at timestamptz,
  author_id uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists announcements_author_id_idx on public.announcements (author_id);
create index if not exists announcements_published_at_idx
  on public.announcements (published_at desc)
  where published_at is not null;

create table if not exists public.guidelines (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  content text not null,
  category text not null default 'general',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Clinical / portal
-- ---------------------------------------------------------------------------

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.users (id) on delete cascade,
  doctor_id uuid not null references public.doctors (id) on delete restrict,
  department_id uuid not null references public.departments (id) on delete restrict,
  appointment_date timestamptz not null,
  status public.appointment_status not null default 'pending',
  notes text,
  staff_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists appointments_patient_id_idx on public.appointments (patient_id);
create index if not exists appointments_doctor_id_idx on public.appointments (doctor_id);
create index if not exists appointments_department_id_idx on public.appointments (department_id);
create index if not exists appointments_date_idx on public.appointments (appointment_date);

create unique index if not exists appointments_doctor_slot_key
  on public.appointments (doctor_id, appointment_date)
  where status <> 'cancelled';

create table if not exists public.test_results (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  ordered_at timestamptz not null default now(),
  released_at timestamptz,
  storage_path text not null,
  mime_type text not null default 'application/pdf',
  created_at timestamptz not null default now()
);

create index if not exists test_results_patient_id_idx on public.test_results (patient_id);

-- ---------------------------------------------------------------------------
-- Private helpers (not exposed through the Data API)
-- ---------------------------------------------------------------------------

create or replace function private.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select u.role
  from public.users u
  where u.id = (select auth.uid())
$$;

create or replace function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select private.current_user_role() in ('admin', 'doctor')),
    false
  )
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select private.current_user_role() = 'admin'), false)
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  assigned_role public.user_role := 'patient';
begin
  if new.raw_app_meta_data ? 'role'
     and (new.raw_app_meta_data ->> 'role') in ('patient', 'doctor', 'admin') then
    assigned_role := (new.raw_app_meta_data ->> 'role')::public.user_role;
  end if;

  insert into public.users (id, role)
  values (new.id, assigned_role)
  on conflict (id) do nothing;

  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

revoke all on function private.current_user_role() from public;
revoke all on function private.is_staff() from public;
revoke all on function private.is_admin() from public;
revoke all on function private.handle_new_user() from public;

grant execute on function private.current_user_role() to authenticated;
grant execute on function private.is_staff() to authenticated;
grant execute on function private.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.doctors enable row level security;
alter table public.doctor_schedules enable row level security;
alter table public.announcements enable row level security;
alter table public.guidelines enable row level security;
alter table public.appointments enable row level security;
alter table public.test_results enable row level security;

alter table public.users force row level security;
alter table public.profiles force row level security;
alter table public.appointments force row level security;
alter table public.test_results force row level security;

-- users
drop policy if exists users_select_self_or_staff on public.users;
create policy users_select_self_or_staff
  on public.users
  for select
  to authenticated
  using (
    id = (select auth.uid())
    or (select private.is_staff())
  );

drop policy if exists users_update_self on public.users;
create policy users_update_self
  on public.users
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and role = (select private.current_user_role()));

drop policy if exists users_admin_all on public.users;
create policy users_admin_all
  on public.users
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- profiles
drop policy if exists profiles_select_self_or_staff on public.profiles;
create policy profiles_select_self_or_staff
  on public.profiles
  for select
  to authenticated
  using (
    id = (select auth.uid())
    or (select private.is_staff())
  );

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all
  on public.profiles
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- public catalogs
drop policy if exists departments_public_read on public.departments;
create policy departments_public_read
  on public.departments
  for select
  to anon, authenticated
  using (true);

drop policy if exists departments_admin_write on public.departments;
create policy departments_admin_write
  on public.departments
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists doctors_public_read on public.doctors;
create policy doctors_public_read
  on public.doctors
  for select
  to anon, authenticated
  using (is_published or (select private.is_staff()));

drop policy if exists doctors_admin_write on public.doctors;
create policy doctors_admin_write
  on public.doctors
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists schedules_public_read on public.doctor_schedules;
create policy schedules_public_read
  on public.doctor_schedules
  for select
  to anon, authenticated
  using (true);

drop policy if exists schedules_admin_write on public.doctor_schedules;
create policy schedules_admin_write
  on public.doctor_schedules
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists announcements_public_read on public.announcements;
create policy announcements_public_read
  on public.announcements
  for select
  to anon, authenticated
  using (published_at is not null and published_at <= now());

drop policy if exists announcements_staff_read_all on public.announcements;
create policy announcements_staff_read_all
  on public.announcements
  for select
  to authenticated
  using ((select private.is_staff()));

drop policy if exists announcements_admin_write on public.announcements;
create policy announcements_admin_write
  on public.announcements
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists guidelines_public_read on public.guidelines;
create policy guidelines_public_read
  on public.guidelines
  for select
  to anon, authenticated
  using (true);

drop policy if exists guidelines_admin_write on public.guidelines;
create policy guidelines_admin_write
  on public.guidelines
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- appointments
drop policy if exists appointments_patient_select on public.appointments;
create policy appointments_patient_select
  on public.appointments
  for select
  to authenticated
  using (
    patient_id = (select auth.uid())
    or (select private.is_staff())
  );

drop policy if exists appointments_patient_insert on public.appointments;
create policy appointments_patient_insert
  on public.appointments
  for insert
  to authenticated
  with check (
    patient_id = (select auth.uid())
    and status = 'pending'
  );

drop policy if exists appointments_patient_cancel on public.appointments;
create policy appointments_patient_cancel
  on public.appointments
  for update
  to authenticated
  using (patient_id = (select auth.uid()))
  with check (
    patient_id = (select auth.uid())
    and status in ('pending', 'cancelled')
  );

drop policy if exists appointments_staff_update on public.appointments;
create policy appointments_staff_update
  on public.appointments
  for update
  to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

-- test results
drop policy if exists test_results_patient_select on public.test_results;
create policy test_results_patient_select
  on public.test_results
  for select
  to authenticated
  using (
    (
      patient_id = (select auth.uid())
      and released_at is not null
    )
    or (select private.is_staff())
  );

drop policy if exists test_results_admin_write on public.test_results;
create policy test_results_admin_write
  on public.test_results
  for all
  to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

-- ---------------------------------------------------------------------------
-- Storage: private results
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('test-results', 'test-results', false)
on conflict (id) do nothing;

drop policy if exists test_results_objects_select on storage.objects;
create policy test_results_objects_select
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'test-results'
    and (
      (select private.is_staff())
      or split_part(name, '/', 1) = (select auth.uid())::text
    )
  );

drop policy if exists test_results_objects_staff_write on storage.objects;
create policy test_results_objects_staff_write
  on storage.objects
  for all
  to authenticated
  using (
    bucket_id = 'test-results'
    and (select private.is_staff())
  )
  with check (
    bucket_id = 'test-results'
    and (select private.is_staff())
  );

-- Dashboard migration: 202611190001_dashboards.sql
-- Apply after schema.sql on existing projects. Fresh projects include this block.
begin;

alter table public.announcements add column if not exists category text not null default 'Επιστημονικές Ανακοινώσεις';
alter table public.announcements add column if not exists image_path text not null default '/media/hospital/epeigonta.webp';

grant usage on schema private to anon, authenticated;
grant execute on function private.current_user_role(), private.is_staff(), private.is_admin() to anon;

create or replace function private.is_assigned_doctor(p_patient uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.appointments a join public.doctors d on d.id = a.doctor_id
    where a.patient_id = p_patient and d.user_id = (select auth.uid())
  )
$$;
revoke all on function private.is_assigned_doctor(uuid) from public;
grant execute on function private.is_assigned_doctor(uuid) to anon, authenticated;

drop policy if exists users_update_self on public.users;
drop policy if exists users_select_self_or_staff on public.users;
create policy users_select_self_or_staff on public.users for select to authenticated
using (id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists profiles_select_self_or_staff on public.profiles;
create policy profiles_select_self_or_staff on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select private.is_admin()) or private.is_assigned_doctor(id));

drop policy if exists appointments_patient_select on public.appointments;
create policy appointments_patient_select on public.appointments for select to authenticated
using (patient_id = (select auth.uid()) or (select private.is_admin()) or exists (
  select 1 from public.doctors d where d.id = doctor_id and d.user_id = (select auth.uid())
));
drop policy if exists appointments_patient_insert on public.appointments;
drop policy if exists appointments_patient_cancel on public.appointments;
drop policy if exists appointments_staff_update on public.appointments;
-- Mutations go through bounded functions; users cannot change ownership/status directly.
revoke insert, update, delete on public.appointments from anon, authenticated;
grant select on public.appointments to authenticated;

create or replace function public.available_appointment_slots(
  p_doctor uuid, p_from timestamptz default now(), p_until timestamptz default now() + interval '14 days'
) returns table(slot_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select distinct local_slot at time zone 'Europe/Athens' as slot_at
  from public.doctors d
  join public.departments dep on dep.id = d.department_id and dep.is_bookable
  join public.doctor_schedules s on s.doctor_id = d.id and s.slot_minutes between 5 and 120
  cross join lateral generate_series(
    (greatest(p_from, now()) at time zone 'Europe/Athens')::date,
    (least(p_until, now() + interval '31 days') at time zone 'Europe/Athens')::date,
    interval '1 day'
  ) day_at
  cross join lateral generate_series(
    day_at::date + s.start_time,
    day_at::date + s.end_time - make_interval(mins => s.slot_minutes),
    make_interval(mins => s.slot_minutes)
  ) local_slot
  where d.id = p_doctor and d.is_published
    and extract(dow from day_at) = s.weekday
    and local_slot at time zone 'Europe/Athens' > greatest(p_from, now())
    and local_slot at time zone 'Europe/Athens' <= least(p_until, now() + interval '31 days')
    and not exists (select 1 from public.appointments a where a.doctor_id = d.id
      and a.appointment_date = local_slot at time zone 'Europe/Athens' and a.status <> 'cancelled')
  order by slot_at limit 600
$$;
revoke all on function public.available_appointment_slots(uuid,timestamptz,timestamptz) from public;
grant execute on function public.available_appointment_slots(uuid,timestamptz,timestamptz) to authenticated;

create or replace function public.request_appointment(p_doctor uuid, p_department uuid, p_at timestamptz, p_notes text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if (select auth.uid()) is null or (select private.current_user_role()) is distinct from 'patient' then
    raise exception 'Patient account required' using errcode = '42501';
  end if;
  if char_length(coalesce(p_notes,'')) > 500 or not exists (
    select 1 from public.doctors d where d.id = p_doctor and d.department_id = p_department
  ) then raise exception 'Invalid booking' using errcode = '22023'; end if;
  if not exists (select 1 from public.available_appointment_slots(p_doctor, p_at - interval '1 minute', p_at + interval '1 minute') s where s.slot_at = p_at) then
    raise exception 'Slot unavailable' using errcode = '23505';
  end if;
  insert into public.appointments(patient_id, doctor_id, department_id, appointment_date, notes, status)
  values ((select auth.uid()), p_doctor, p_department, p_at, nullif(trim(p_notes),''), 'pending') returning id into new_id;
  return new_id;
end
$$;
revoke all on function public.request_appointment(uuid,uuid,timestamptz,text) from public;
grant execute on function public.request_appointment(uuid,uuid,timestamptz,text) to authenticated;

create or replace function public.change_appointment_status(p_id uuid, p_status public.appointment_status)
returns void language plpgsql security definer set search_path = '' as $$
declare a public.appointments; role_now public.user_role;
begin
  role_now := private.current_user_role();
  select * into a from public.appointments where id = p_id for update;
  if a.id is null or (select auth.uid()) is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  if role_now = 'patient' then
    if a.patient_id <> (select auth.uid()) or p_status <> 'cancelled' or a.status not in ('pending','confirmed') or a.appointment_date <= now() then
      raise exception 'Not allowed' using errcode = '42501';
    end if;
  elsif role_now = 'doctor' then
    if not exists (select 1 from public.doctors d where d.id = a.doctor_id and d.user_id = (select auth.uid())) then
      raise exception 'Not allowed' using errcode = '42501';
    end if;
  elsif role_now is distinct from 'admin' then raise exception 'Not allowed' using errcode = '42501';
  end if;
  if not ((a.status = 'pending' and p_status in ('confirmed','cancelled')) or
          (a.status = 'confirmed' and p_status in ('completed','cancelled'))) then
    raise exception 'Invalid status transition' using errcode = '22023';
  end if;
  if p_status = 'completed' and a.appointment_date > now() then
    raise exception 'Future appointment cannot be completed' using errcode = '22023';
  end if;
  update public.appointments set status = p_status, updated_at = now() where id = p_id;
end
$$;
revoke all on function public.change_appointment_status(uuid,public.appointment_status) from public;
grant execute on function public.change_appointment_status(uuid,public.appointment_status) to authenticated;

create or replace function public.update_own_doctor_profile(p_bio text, p_specialty text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if private.current_user_role() is distinct from 'doctor' or char_length(p_bio) > 5000 or char_length(p_specialty) not between 2 and 120 then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  update public.doctors set bio = trim(p_bio), specialty = trim(p_specialty) where user_id = (select auth.uid());
end
$$;
revoke all on function public.update_own_doctor_profile(text,text) from public;
grant execute on function public.update_own_doctor_profile(text,text) to authenticated;

drop policy if exists announcements_staff_read_all on public.announcements;
create policy announcements_staff_read_all on public.announcements for select to authenticated
using ((select private.is_admin()));

drop policy if exists test_results_patient_select on public.test_results;
create policy test_results_patient_select on public.test_results for select to authenticated
using ((patient_id = (select auth.uid()) and released_at is not null and released_at <= now())
  or (select private.is_admin()) or private.is_assigned_doctor(patient_id));
drop policy if exists test_results_admin_write on public.test_results;
create policy test_results_admin_write on public.test_results for all to authenticated
using ((select private.is_admin()) or private.is_assigned_doctor(patient_id))
with check (((select private.is_admin()) or private.is_assigned_doctor(patient_id))
  and split_part(storage_path,'/',1) = patient_id::text);

drop policy if exists test_results_objects_select on storage.objects;
create policy test_results_objects_select on storage.objects for select to authenticated
using (bucket_id = 'test-results' and (
  (select private.is_admin()) or exists (
    select 1 from public.test_results r where r.storage_path = name
      and ((r.patient_id = (select auth.uid()) and r.released_at is not null and r.released_at <= now())
        or private.is_assigned_doctor(r.patient_id))
  )
));
drop policy if exists test_results_objects_staff_write on storage.objects;
drop policy if exists test_results_objects_insert on storage.objects;
create policy test_results_objects_insert on storage.objects for insert to authenticated
with check (bucket_id = 'test-results' and ((select private.is_admin()) or exists (
  select 1 from public.appointments a join public.doctors d on d.id = a.doctor_id
  where a.patient_id::text = split_part(name,'/',1) and d.user_id = (select auth.uid())
)));
drop policy if exists test_results_objects_delete on storage.objects;
create policy test_results_objects_delete on storage.objects for delete to authenticated
using (bucket_id = 'test-results' and ((select private.is_admin()) or exists (
  select 1 from public.appointments a join public.doctors d on d.id = a.doctor_id
  where a.patient_id::text = split_part(name,'/',1) and d.user_id = (select auth.uid())
)));
update storage.buckets set file_size_limit = 5242880, allowed_mime_types = array['application/pdf'] where id = 'test-results';

create index if not exists appointments_patient_doctor_idx on public.appointments(patient_id, doctor_id);
create index if not exists doctors_auth_user_idx on public.doctors(user_id);

commit;

-- Access migration: 202611190002_access.sql
begin;

create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 3 and 150),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) between 7 and 40),
  status text not null default 'pending' check (status in ('pending','processing','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.users(id),
  user_id uuid references public.users(id),
  email_sent_at timestamptz,
  activated_at timestamptz
);
create unique index if not exists access_requests_pending_email on public.access_requests(lower(email)) where status in ('pending','processing');
alter table public.access_requests enable row level security;
alter table public.access_requests force row level security;
drop policy if exists access_requests_admin_select on public.access_requests;
create policy access_requests_admin_select on public.access_requests for select to authenticated using ((select private.is_admin()));
revoke all on public.access_requests from anon, authenticated;
grant select on public.access_requests to authenticated;
grant all on public.access_requests to service_role;

create or replace function public.claim_patient_access(p_request uuid,p_reviewer uuid)
returns setof public.access_requests language sql security definer set search_path='' as $$
  update public.access_requests set status='processing',reviewed_by=p_reviewer,reviewed_at=now()
  where id=p_request and (status='pending' or (status='processing' and reviewed_at < now()-interval '2 minutes'))
    and exists(select 1 from public.users where id=p_reviewer and role='admin')
  returning *;
$$;
revoke all on function public.claim_patient_access(uuid,uuid) from public,anon,authenticated;
grant execute on function public.claim_patient_access(uuid,uuid) to service_role;

-- Recover interrupted Auth provisioning only for this exact, trusted request.
create or replace function public.finalize_patient_access(p_request uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare request public.access_requests; identity uuid;
begin
  select * into request from public.access_requests where id=p_request and status='processing' for update;
  if not found then return null; end if;
  select id into identity from auth.users where lower(email)=lower(request.email)
    and raw_app_meta_data->>'nnk_app'='nnk'
    and raw_app_meta_data->>'role'='patient'
    and raw_app_meta_data->>'nnk_access_request_id'=p_request::text;
  if identity is null then return null; end if;
  insert into public.users(id,role) values(identity,'patient') on conflict(id) do nothing;
  if not exists(select 1 from public.users where id=identity and role='patient') then raise exception 'Unexpected account role'; end if;
  insert into public.profiles(id,full_name) values(identity,request.full_name) on conflict(id) do nothing;
  update public.profiles set phone=request.phone where id=identity;
  if not found then raise exception 'Missing patient profile'; end if;
  update public.access_requests set status='approved',user_id=identity where id=p_request;
  return identity;
end $$;
revoke all on function public.finalize_patient_access(uuid) from public,anon,authenticated;
grant execute on function public.finalize_patient_access(uuid) to service_role;

create table if not exists public.form_rate_limits (
  bucket text not null,
  fingerprint text not null,
  window_start bigint not null,
  attempts integer not null default 1,
  primary key(bucket, fingerprint, window_start)
);
create table if not exists public.captcha_redemptions (
  token_hash text primary key,
  expires_at timestamptz not null
);
alter table public.form_rate_limits enable row level security;
alter table public.form_rate_limits force row level security;
alter table public.captcha_redemptions enable row level security;
alter table public.captcha_redemptions force row level security;
revoke all on public.form_rate_limits, public.captcha_redemptions from anon, authenticated;
grant all on public.form_rate_limits, public.captcha_redemptions to service_role;

-- A single atomic operation bounds submissions across serverless instances.
create or replace function public.consume_form_attempt(p_bucket text, p_fingerprint text, p_limit integer, p_seconds integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare n integer; window_at bigint;
begin
  if p_limit not between 1 and 200 or p_seconds not between 60 and 86400 or char_length(p_fingerprint) <> 64 or char_length(p_bucket) > 60 then return false; end if;
  window_at := floor(extract(epoch from now()) / p_seconds)::bigint * p_seconds;
  insert into public.form_rate_limits(bucket,fingerprint,window_start) values(p_bucket,p_fingerprint,window_at)
  on conflict(bucket,fingerprint,window_start) do update set attempts=public.form_rate_limits.attempts+1 returning attempts into n;
  delete from public.form_rate_limits where ctid in (select ctid from public.form_rate_limits where window_start < extract(epoch from now()-interval '2 days') limit 100);
  return n <= p_limit;
end $$;
create or replace function public.redeem_captcha(p_hash text, p_expires timestamptz)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if char_length(p_hash) <> 64 or p_expires <= now() or p_expires > now()+interval '11 minutes' then return false; end if;
  delete from public.captcha_redemptions where ctid in (select ctid from public.captcha_redemptions where expires_at < now() limit 100);
  insert into public.captcha_redemptions(token_hash,expires_at) values(p_hash,p_expires) on conflict do nothing;
  return found;
end $$;
revoke all on function public.consume_form_attempt(text,text,integer,integer), public.redeem_captcha(text,timestamptz) from public, anon, authenticated;
grant execute on function public.consume_form_attempt(text,text,integer,integer), public.redeem_captcha(text,timestamptz) to service_role;
notify pgrst, 'reload schema';
commit;

-- Form submissions: 202612070001_submissions.sql
begin;

create table if not exists public.form_submissions (
  id uuid primary key,
  form_id text not null check (form_id in ('contact','complaints-letter','thanks-letter','questionnaire-internal','questionnaire-external','questionnaire-blood')),
  answers jsonb not null check (jsonb_typeof(answers) = 'array' and octet_length(answers::text) <= 48000),
  payload_hash text not null check (length(payload_hash) = 64),
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.users(id) on delete set null,
  notification_status text not null default 'pending' check (notification_status in ('pending','sending','sent','failed')),
  notification_attempted_at timestamptz
);
create index if not exists form_submissions_inbox on public.form_submissions(status, created_at desc);
alter table public.form_submissions enable row level security;
alter table public.form_submissions force row level security;
revoke all on public.form_submissions from anon, authenticated;
grant select on public.form_submissions to authenticated;
grant update (status, reviewed_at, reviewed_by) on public.form_submissions to authenticated;
grant all on public.form_submissions to service_role;
drop policy if exists submissions_admin_select on public.form_submissions;
create policy submissions_admin_select on public.form_submissions for select to authenticated using ((select private.is_admin()));
drop policy if exists submissions_admin_update on public.form_submissions;
create policy submissions_admin_update on public.form_submissions for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create or replace function public.claim_submission_notification(p_id uuid)
returns boolean language sql security definer set search_path='' as $$
  with claimed as (
    update public.form_submissions set notification_status='sending', notification_attempted_at=now()
    where id=p_id and (notification_status in ('pending','failed')
      or notification_status='sending' and notification_attempted_at < now() - interval '2 minutes')
    returning id
  ) select exists (select 1 from claimed)
$$;
revoke all on function public.claim_submission_notification(uuid) from public, anon, authenticated;
grant execute on function public.claim_submission_notification(uuid) to service_role;
notify pgrst, 'reload schema';
commit;

-- Hospital directory: 202612070002_catalog_updates.sql
begin;
-- Hospital-supplied phone directory and correction note, 2026-11-25.
update public.departments set phone='28210 82538' where slug='epeigonta';
update public.departments set phone='28210 82539' where slug='aktinologiko';
update public.departments set phone='28210 82753' where slug='anaisthisiologiko';
update public.departments set phone='28210 82754' where slug='pathologiki';
update public.departments set phone='28210 82751' where slug='kardiologiki';
update public.departments set phone='28210 82759' where slug='ypervariki';
update public.departments set phone='28210 82536' where slug='odontiatriko';
update public.departments set phone='28210 82540' where slug='cheirourgiki';
update public.departments set phone='28210 82755' where slug='viopathologiko';
update public.departments set phone='28210 82750' where slug='pneumonologiko';
update public.departments set phone='28210 82752' where slug='ofthalmologiki';
update public.departments set phone='28210 82760' where slug='orthopediki';
update public.departments set phone='28210 82649' where slug='psychiatriki';
update public.departments set phone='28210 82780' where slug='orl';
update public.departments set phone='28210 82537' where slug='fysikotherapeftirio';
update public.departments set phone='28210 82756' where slug='aposteirosi';
update public.departments set phone='28210 82795' where slug='psychologia';
update public.departments set location_floor='1ος όροφος' where slug='orthopediki';
update public.departments set location_floor='1ος όροφος' where slug='pneumonologiko';
update public.departments set location_floor='1ος όροφος' where slug='viopathologiko';
update public.departments set location_floor='1ος όροφος' where slug='odontiatriko';
update public.departments set location_floor='1ος όροφος' where slug='diaitologiko';
update public.departments set location_floor='1ος όροφος' where slug='psychologia';
update public.departments set location_floor='Ισόγειο' where slug='ypervariki';
update public.departments set description='Υπέρηχοι, ακτινογραφίες και αξονικές τομογραφίες (CT), με παραπεμπτικό.' where slug='aktinologiko';
insert into public.departments (id,name,slug,sector,location_floor,phone,is_bookable,sort_order,description,visiting_notes,created_at) values ('00000000-0000-4000-8000-000000000023','Ιατρείο Πόνου','iatreio-ponou','surgical',null,null,false,23,'Το Ιατρείο Πόνου ανακουφίζει τους ασθενείς από τον οξύ ή χρόνιο πόνο και από το άγχος που προκαλεί ένα χρόνιο ή απειλητικό για τη ζωή νόσημα. Στόχος είναι η διαφύλαξη και η βελτιστοποίηση της ποιότητας ζωής των ασθενών και των φροντιστών τους.',null,'2026-12-07T00:00:00.000Z') on conflict (slug) do update set name=excluded.name,description=excluded.description,phone=excluded.phone;
insert into public.departments (id,name,slug,sector,location_floor,phone,is_bookable,sort_order,description,visiting_notes,created_at) values ('00000000-0000-4000-8000-000000000024','Φυσικοθεραπευτήριο','fysikotherapeftirio','outpatient',null,'28210 82537',false,24,'Θεραπεία και προγράμματα αποκατάστασης για εξωτερικούς και νοσηλευόμενους ασθενείς, κατόπιν παραπομπής ιατρού.',null,'2026-12-07T00:00:00.000Z') on conflict (slug) do update set name=excluded.name,description=excluded.description,phone=excluded.phone;
insert into public.departments (id,name,slug,sector,location_floor,phone,is_bookable,sort_order,description,visiting_notes,created_at) values ('00000000-0000-4000-8000-000000000025','Κεντρική Αποστείρωση','aposteirosi','surgical',null,'28210 82756',false,25,'Το τμήμα Κεντρικής Αποστείρωσης του Ναυτικού Νοσοκομείου Κρήτης (ΝΝΚ) υπάγεται στη Διεύθυνση Νοσηλευτικής Υπηρεσίας και καλύπτει τις ανάγκες αποστείρωσης όλων των επιμέρους τμημάτων του νοσηλευτικού ιδρύματος (Χειρουργείο, Αναισθησιολογικό, Τμήμα Επειγόντων Περιστατικών και Εξωτερικά Ιατρεία).',null,'2026-12-07T00:00:00.000Z') on conflict (slug) do update set name=excluded.name,description=excluded.description,phone=excluded.phone;
notify pgrst, 'reload schema';
commit;
