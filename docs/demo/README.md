# NNK functional demonstration

## Current website workflow, 2026-12-07

The public website now sends patient registration and booking to the hospital's
official provider, `https://ekelynnk.opsyed.army.gr/`. The retained patient/demo
implementation and the historical walkthrough below no longer describe the
public navigation. `/portal/*` and `/register` redirect to the official service.

The staff dashboard provides an inbox at `/admin/submissions` for contact
messages, complaints, thanks and all three satisfaction questionnaires. Only
administrators can read submissions or update their status. Patients, doctors
and anonymous visitors have no database read access. Answers are immutable to
dashboard users; public writes go through the validated server endpoints with
CAPTCHA, input limits and retry idempotency.

Questionnaires request no names or contact details. Letter/contact forms retain
the contact fields the visitor supplies. Do not enter medical information.

Apply `supabase/migrations/202612070001_submissions.sql` and
`supabase/migrations/202612070002_catalog_updates.sql` to an existing dedicated
project. For the isolated demo, use `supabase/demo/submissions.sql` and
`supabase/demo/catalog-updates.sql`. Fresh installations include these changes
in the generated schema/installer. Run `node scripts/build-demo-schema.mjs` after
editing migration sources.

Email is disabled by default and is not required for successful receipt.
After the hospital domain and sender are approved, configure `RESEND_API_KEY`,
`CONTACT_EMAIL_FROM`, `NNK_SITE_URL` and `NNK_FORM_EMAIL_NOTIFICATIONS=true`.
Notifications contain only a staff sign-in link to the new submission, never
answers or contact details. Existing pending submissions are not sent in bulk
when this flag changes. Failed emails do not undo an inbox receipt.

Local verification commands:

```bash
node --env-file=.demo/local.env scripts/test-submissions.mjs
node scripts/test-contact-email.mjs
```

The integration test only permits the local fictional demo, cleans up its own
submissions, and covers all form types, validation, conditional fields,
duplicate/replayed requests, data access, the dashboard status action and
external booking redirects. It targets `http://localhost:3100` and uses the dev
action manifest by default. To test a production build, set
`TEST_ACTION_MANIFEST=.next/server/server-reference-manifest.json`.

The implementation was verified locally and deployed to
https://nnk-demo.vercel.app/ on 2026-12-07, with both incremental migrations
applied to the remote `nnk_demo` schema. Live verification covered all form
types, administrator-only access, the dashboard status action and booking
redirects. Synthetic submissions were cleaned up. Deployment details are in
`docs/demo/deployment.md`; live browser captures are in
`docs/previews/drive-update-20261207/live/`.

## Historical demo

This demo uses fictional identities and documents. Do not enter real patient data.

## Database sources

- `supabase/schema.sql`: complete canonical schema for a dedicated hospital project.
- `supabase/migrations/202611190000_initial.sql`: initial schema.
- `supabase/migrations/202611190001_dashboards.sql`: dashboard authorization and booking functions.
- `supabase/migrations/202611190002_access.sql`: access queue, recoverable account issuance and atomic form protection.
- `supabase/demo/access.sql`: generated incremental migration for the shared demo project.
- `scripts/build-demo-schema.mjs`: regenerates the canonical migration pair and isolated shared-project installer from the same source.
- `supabase/demo/install.sql`: generated atomic installer for `nnk_demo` and `nnk_demo_private`, a tagged Auth trigger, private bucket `nnk-demo-results`, explicit grants, RLS, and restrictive shared-project guards.
- `supabase/demo/catalog.sql`: catalog seed, scoped to `nnk_demo`.

Never apply the `public` installer to the selected DivingPark project. The isolated installer does not replace its Auth triggers, existing tables, rows, or existing policies. It adds restrictive policies for NNK-tagged identities on existing public tables that already have RLS enabled. Existing application identities retain their existing policies. Existing tables without RLS remain governed by that project's own configuration; this is not a fully independent Supabase tenant. Auth, billing quotas, storage service, JWT configuration and project administration remain shared. Keep this arrangement temporary and use only fictional NNK records.

The bucket boundary is restrictive because permissive storage policies combine with OR. A generic authenticated read or insert policy must not expose an NNK PDF. The public installer is for a dedicated project and assumes its own storage policies.

## Installation

1. Audit existing `auth.users` triggers, storage policies and public RLS. The selected project's audit found no Auth triggers and generic authenticated storage rules. Do not change these findings blindly on a different project.
2. Run `node scripts/build-demo-schema.mjs` and review `supabase/demo/install.sql`.
3. Apply the isolated installer, then catalog seed, as a database administrator.
4. Add `nnk_demo` to the Data API exposed schemas, preserving existing entries. Never expose `nnk_demo_private`.
5. Configure `.env.local` with the URL, publishable key, `NEXT_PUBLIC_SUPABASE_DB_SCHEMA=nnk_demo`, `NNK_RESULTS_BUCKET=nnk-demo-results`, and `NNK_DEMO_MODE=true`.
6. Configure `SUPABASE_SERVICE_ROLE_KEY`, a random `NNK_ANTIBOT_SECRET` of at least 32 characters, and `NNK_SITE_URL` on the server. The service key is required at runtime for the private access queue, staff-approved issuance and form-protection RPCs. Never use a `NEXT_PUBLIC_` prefix or expose it to browser code. Keep script settings separately in ignored `.demo/provision.env`.
7. Run `node --env-file=.demo/provision.env scripts/provision-demo.mjs`. This creates five fictional accounts, two linked physicians, weekly schedules, past visits, draft/published articles, and private PDFs. It refuses to operate without demo mode, never changes a non-NNK identity, and keeps passwords in ignored `.demo/<database-host>/credentials.md` with file mode 0600.
8. Run `node --env-file=.demo/provision.env scripts/test-demo.mjs`. It verifies real RLS and Storage access, concurrent bookings, approval/cancellation, upload/release, and draft/public visibility. It removes only test rows/files created in that run.

For local testing, use the official Supabase CLI. The local configuration and credentials stay in ignored `.demo/`. Local services belong to the `NNK` stack; unrelated Docker containers must not be stopped.

## Accounts and authorization

| Role | Patient area | Staff area | Scope |
| --- | --- | --- | --- |
| patient | overview, booking, appointments, history, released PDFs | denied | own records |
| doctor | redirected to staff | own appointments, results, profile | assigned appointments and related patients |
| admin | redirected to staff | appointments, results, announcements, physicians, account roster | NNK records |

Every protected layout and server mutation checks the account role. RLS enforces ownership independently of the UI. Roles are stored in the database, never accepted from editable user metadata. The shared Auth trigger only provisions identities carrying trusted `app_metadata.nnk_app=nnk_demo`.

Appointment insert/status changes use bounded security-definer functions with empty search paths. Available slots come from weekly schedules in Europe/Athens; reservations are unique per doctor and timestamp, including concurrent requests. The patient can request or cancel, staff can confirm/cancel, and the assigned physician can complete past confirmed appointments. Pending slots remain reserved until cancelled; automatic expiry, staff calendar rescheduling and appointment notification delivery are not implemented.

PDFs are private, limited to 5 MB, and checked for PDF signature. Metadata and Storage access must both authorize the caller. Downloads use a 60-second signed URL. This does not constitute antivirus scanning or a clinical results-signing workflow.

Announcements support text, category, a selection of existing images, draft and publication. Only published items appear on the public list, article page and homepage. The account roster includes a private access queue and patient account issuance. Only secretariat/admin can approve a patient after checking identity and eligibility. Staff roles remain IT-managed.

## Demo walkthrough

- Start at `https://nnk-demo.vercel.app/`. The former `/demo` redirects home.
- Home → book appointment → patient sign-in. A new patient selects request access, even without a previous physical visit. They can also phone the secretariat.
- Secretariat opens `/login?mode=staff` → accounts → verifies identity and eligibility → approves. A private, single-use activation link lets the patient choose a password. Staff never chooses or emails a plaintext password.
- The account stays behind password setup in the application until activation completes. Interrupted provisioning can resume from the same request after two minutes. The finalizer only accepts a trusted Auth identity tagged with that exact request.
- Email delivery is pending hospital IT. The UI explicitly states that no email was sent; only in demo mode, admin sees a private test activation link. Existing accounts are never overwritten.
- Patient requests a future appointment with the demo physician.
- Secretariat confirms it and publishes an announcement.
- Physician sees their own appointment, uploads the sample PDF, and releases it.
- Patient sees the confirmation and downloads their own released PDF.
- A second patient and second physician demonstrate record isolation.

Use separate browser profiles for simultaneous roles, or sign out between role changes. Do not send credentials in a public page or include them in screenshots.

## Deployment

Deploy the working checkout using Vercel CLI or the connected Vercel provider. No Git commit is required for CLI deployment. Exclude `.demo`, local environment files, test artifacts, SQL credentials and local build output using `.vercelignore`. Deploy the public settings and the server-only runtime secrets listed above. Configure `NNK_SITE_URL=https://nnk-demo.vercel.app`. Add `RESEND_API_KEY` and `ACCOUNT_EMAIL_FROM`/`CONTACT_EMAIL_FROM` only after a sender/domain is approved by IT. Configure `next build --webpack` if the local Turbopack build stalls.

Verify home, role sign-in, direct-route restrictions, access approval and activation, booking, news publication and PDF download on the actual deployment. Record the verified deployment URL and date separately. A successful local build alone does not confirm a public deployment.

## Form protection and checks

Public login, access requests and contact messages use a self-hosted ALTCHA proof of work with server verification, purpose binding, a signed ten-minute expiry and atomic one-use redemption. Database counters bound submissions across serverless instances; IP fingerprints are HMAC hashes. Honeypots and input/body limits supplement the checks. No external CAPTCHA account or tracking service is required. An automated proof of work reduces abuse; it does not guarantee every submitter is human.

Run `node --env-file=.demo/provision.env scripts/test-access.mjs` against a built local server with email delivery disabled. It exercises the actual HTTP server actions, a real challenge and solution, queue/RPC privacy, atomic limits/replays/claims, account collision handling, interrupted issuance recovery, activation token replay, password setup, booking destination, pending email behavior and the PDF download endpoint. `TEST_SITE_URL=https://nnk-demo.vercel.app` checks the deployed build using its public action references. Test identities are fictional and cleaned up.

Contact delivery returns an explicit unavailable response until email is configured. Patient feedback questionnaires remain clearly labeled previews; they do not claim that responses were saved. Appointment forms require an activated patient session and database authorization.

## Production handover

The hospital's final infrastructure should use a dedicated database/project, hospital-managed identities and access issuance, approved storage retention and backups, logging/audit requirements, and its own email provider/domain. Contact email sending remains pending the hospital IT configuration. Patient feedback forms elsewhere on the public site are not made operational by this dashboard change. Only describe workflows verified in this document as functional.
