-- GENERATED incremental submissions migration.
begin;

create table if not exists nnk_demo.form_submissions (
  id uuid primary key,
  form_id text not null check (form_id in ('contact','complaints-letter','thanks-letter','questionnaire-internal','questionnaire-external','questionnaire-blood')),
  answers jsonb not null check (jsonb_typeof(answers) = 'array' and octet_length(answers::text) <= 48000),
  payload_hash text not null check (length(payload_hash) = 64),
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references nnk_demo.users(id) on delete set null,
  notification_status text not null default 'pending' check (notification_status in ('pending','sending','sent','failed')),
  notification_attempted_at timestamptz
);
create index if not exists form_submissions_inbox on nnk_demo.form_submissions(status, created_at desc);
alter table nnk_demo.form_submissions enable row level security;
alter table nnk_demo.form_submissions force row level security;
revoke all on nnk_demo.form_submissions from anon, authenticated;
grant select on nnk_demo.form_submissions to authenticated;
grant update (status, reviewed_at, reviewed_by) on nnk_demo.form_submissions to authenticated;
grant all on nnk_demo.form_submissions to service_role;
drop policy if exists submissions_admin_select on nnk_demo.form_submissions;
create policy submissions_admin_select on nnk_demo.form_submissions for select to authenticated using ((select nnk_demo_private.is_admin()));
drop policy if exists submissions_admin_update on nnk_demo.form_submissions;
create policy submissions_admin_update on nnk_demo.form_submissions for update to authenticated
  using ((select nnk_demo_private.is_admin())) with check ((select nnk_demo_private.is_admin()));

create or replace function nnk_demo.claim_submission_notification(p_id uuid)
returns boolean language sql security definer set search_path='' as $$
  with claimed as (
    update nnk_demo.form_submissions set notification_status='sending', notification_attempted_at=now()
    where id=p_id and (notification_status in ('pending','failed')
      or notification_status='sending' and notification_attempted_at < now() - interval '2 minutes')
    returning id
  ) select exists (select 1 from claimed)
$$;
revoke all on function nnk_demo.claim_submission_notification(uuid) from public, anon, authenticated;
grant execute on function nnk_demo.claim_submission_notification(uuid) to service_role;
notify pgrst, 'reload schema';
commit;
