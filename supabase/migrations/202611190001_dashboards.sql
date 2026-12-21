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
