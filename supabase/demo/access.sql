-- GENERATED incremental access/form migration.
begin;

create table if not exists nnk_demo.access_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 3 and 150),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) between 7 and 40),
  status text not null default 'pending' check (status in ('pending','processing','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references nnk_demo.users(id),
  user_id uuid references nnk_demo.users(id),
  email_sent_at timestamptz,
  activated_at timestamptz
);
create unique index if not exists access_requests_pending_email on nnk_demo.access_requests(lower(email)) where status in ('pending','processing');
alter table nnk_demo.access_requests enable row level security;
alter table nnk_demo.access_requests force row level security;
drop policy if exists access_requests_admin_select on nnk_demo.access_requests;
create policy access_requests_admin_select on nnk_demo.access_requests for select to authenticated using ((select nnk_demo_private.is_admin()));
revoke all on nnk_demo.access_requests from anon, authenticated;
grant select on nnk_demo.access_requests to authenticated;
grant all on nnk_demo.access_requests to service_role;

create or replace function nnk_demo.claim_patient_access(p_request uuid,p_reviewer uuid)
returns setof nnk_demo.access_requests language sql security definer set search_path='' as $$
  update nnk_demo.access_requests set status='processing',reviewed_by=p_reviewer,reviewed_at=now()
  where id=p_request and (status='pending' or (status='processing' and reviewed_at < now()-interval '2 minutes'))
    and exists(select 1 from nnk_demo.users where id=p_reviewer and role='admin')
  returning *;
$$;
revoke all on function nnk_demo.claim_patient_access(uuid,uuid) from public,anon,authenticated;
grant execute on function nnk_demo.claim_patient_access(uuid,uuid) to service_role;

-- Recover interrupted Auth provisioning only for this exact, trusted request.
create or replace function nnk_demo.finalize_patient_access(p_request uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare request nnk_demo.access_requests; identity uuid;
begin
  select * into request from nnk_demo.access_requests where id=p_request and status='processing' for update;
  if not found then return null; end if;
  select id into identity from auth.users where lower(email)=lower(request.email)
    and raw_app_meta_data->>'nnk_app'='nnk_demo'
    and raw_app_meta_data->>'role'='patient'
    and raw_app_meta_data->>'nnk_access_request_id'=p_request::text;
  if identity is null then return null; end if;
  insert into nnk_demo.users(id,role) values(identity,'patient') on conflict(id) do nothing;
  if not exists(select 1 from nnk_demo.users where id=identity and role='patient') then raise exception 'Unexpected account role'; end if;
  insert into nnk_demo.profiles(id,full_name) values(identity,request.full_name) on conflict(id) do nothing;
  update nnk_demo.profiles set phone=request.phone where id=identity;
  if not found then raise exception 'Missing patient profile'; end if;
  update nnk_demo.access_requests set status='approved',user_id=identity where id=p_request;
  return identity;
end $$;
revoke all on function nnk_demo.finalize_patient_access(uuid) from public,anon,authenticated;
grant execute on function nnk_demo.finalize_patient_access(uuid) to service_role;

create table if not exists nnk_demo.form_rate_limits (
  bucket text not null,
  fingerprint text not null,
  window_start bigint not null,
  attempts integer not null default 1,
  primary key(bucket, fingerprint, window_start)
);
create table if not exists nnk_demo.captcha_redemptions (
  token_hash text primary key,
  expires_at timestamptz not null
);
alter table nnk_demo.form_rate_limits enable row level security;
alter table nnk_demo.form_rate_limits force row level security;
alter table nnk_demo.captcha_redemptions enable row level security;
alter table nnk_demo.captcha_redemptions force row level security;
revoke all on nnk_demo.form_rate_limits, nnk_demo.captcha_redemptions from anon, authenticated;
grant all on nnk_demo.form_rate_limits, nnk_demo.captcha_redemptions to service_role;

-- A single atomic operation bounds submissions across serverless instances.
create or replace function nnk_demo.consume_form_attempt(p_bucket text, p_fingerprint text, p_limit integer, p_seconds integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare n integer; window_at bigint;
begin
  if p_limit not between 1 and 200 or p_seconds not between 60 and 86400 or char_length(p_fingerprint) <> 64 or char_length(p_bucket) > 60 then return false; end if;
  window_at := floor(extract(epoch from now()) / p_seconds)::bigint * p_seconds;
  insert into nnk_demo.form_rate_limits(bucket,fingerprint,window_start) values(p_bucket,p_fingerprint,window_at)
  on conflict(bucket,fingerprint,window_start) do update set attempts=nnk_demo.form_rate_limits.attempts+1 returning attempts into n;
  delete from nnk_demo.form_rate_limits where ctid in (select ctid from nnk_demo.form_rate_limits where window_start < extract(epoch from now()-interval '2 days') limit 100);
  return n <= p_limit;
end $$;
create or replace function nnk_demo.redeem_captcha(p_hash text, p_expires timestamptz)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if char_length(p_hash) <> 64 or p_expires <= now() or p_expires > now()+interval '11 minutes' then return false; end if;
  delete from nnk_demo.captcha_redemptions where ctid in (select ctid from nnk_demo.captcha_redemptions where expires_at < now() limit 100);
  insert into nnk_demo.captcha_redemptions(token_hash,expires_at) values(p_hash,p_expires) on conflict do nothing;
  return found;
end $$;
revoke all on function nnk_demo.consume_form_attempt(text,text,integer,integer), nnk_demo.redeem_captcha(text,timestamptz) from public, anon, authenticated;
grant execute on function nnk_demo.consume_form_attempt(text,text,integer,integer), nnk_demo.redeem_captcha(text,timestamptz) to service_role;
notify pgrst, 'reload schema';
commit;
