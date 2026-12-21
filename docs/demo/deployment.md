# Demo deployment verification

## Latest public-site deployment

Published and verified on 2026-12-21 for technical handover and pentest preparation.

- Public site: https://nnk-demo.vercel.app/
- Deployment: `dpl_BH6rWGpa3PvwHtQS6quH8jKqE9ZG` (READY, promoted to production).
- Deployment URL: https://nnk-demo-5tl8frjjg-kostas-projects-64af0b06.vercel.app
- Adds baseline security headers, private no-store/noindex rules, removal of
  X-Powered-By and Google map loading only after the visitor chooses it.
- Updated compatible development dependencies for the npm advisories affecting
  minimatch, semver and cross-spawn. The post-update npm audit reports 0 vulnerabilities.
- Local production build/TypeScript, scoped ESLint, all submission integration
  tests and five notification unit tests passed on the isolated local database.
- Live checks passed for the headers on home, staff login, dashboard/account
  redirects, API and auth callback, and for the map's initial HTML.
- Live synthetic integration passed all five feedback forms, contact receipt,
  administrator inbox/detail access and status server action, non-admin denial,
  immutable answers and official booking redirects. Only this verification's six
  synthetic submissions were removed. Email remains disabled.
- No database migrations or shared-project Auth settings changed in this update.
- Technical requirements and the pentest handover proposal are in
  `docs/handover/2026-12-21/`. They distinguish the shared demo from the dedicated
  environment still needed for an external pentest and production handover.

## Drive content deployment

Published and verified on 2026-12-07 from the current working checkout using
Vercel CLI.

- Public site: https://nnk-demo.vercel.app/
- Deployment: `dpl_4DQPzS3JMcr7F9fW1f35X54BqAkx` (READY, promoted to the production alias).
- Deployment URL: https://nnk-demo-ljx6m4178-kostas-projects-64af0b06.vercel.app
- Includes the Drive content and media updates, external patient booking links,
  Greek typography and translation corrections, and the staff form-submission
  inbox at `/admin/submissions`.
- Applied only `supabase/demo/submissions.sql` and
  `supabase/demo/catalog-updates.sql` to the existing isolated `nnk_demo` schema.
  Confirmed the new table and all three added departments through the remote API.
- The Vercel production build passed. Home, organization, complaints, Pain Clinic
  and hospital pages returned HTTP 200 with the new content. The new director
  WebP and all four new video files returned HTTP 200 with the expected media types.
- Live HTTP integration verified all five feedback forms plus contact receipt,
  administrator inbox/detail access and the deployed status server action.
  Anonymous visitors, patients and doctors could not read or update submissions
  or claim notifications. Administrators could not edit submitted answers.
- Official booking redirects passed. All six synthetic submissions from this
  verification were removed; the inbox was empty after cleanup.
- Browser verification on the public alias confirmed the Greek homepage,
  successful playback of `nnk-hero-202612.mp4`, the new director photo and the
  organization branches. No horizontal overflow was observed at the tested
  1280px viewport. Captures are in
  `docs/previews/drive-update-20261207/live/`.
- Email remains inactive. Successful submissions are stored in the inbox without
  sending notifications; activation awaits the hospital domain and sender.

## Previous public-site deployment

Published on 2026-11-23 from the current working checkout using Vercel CLI.

- Public site: https://nnk-demo.vercel.app/
- Deployment: `dpl_5QBfNYDrtaQmJtPGYg8tNmax1K7S` (READY, production alias assigned).
- Deployment URL: https://nnk-demo-ccw4il42j-kostas-projects-64af0b06.vercel.app
- Includes the pharmacy room, the room camera/footer transition, the reception counter corner and the complete organization dropdown with unified disclosure buttons.
- Production build passed. The public home, contact and pharmacy routes returned HTTP 200; the footer video and nurse image also returned HTTP 200.
- Live browser checks confirmed the organization disclosures, pharmacy room, playing footer video and rising glass footer, plus the reception counter's finished side. No horizontal overflow was observed at the tested desktop size.

The following notes record the earlier deployment and its broader application checks.

Verified on 2026-11-19.

- Public site: https://nnk-demo.vercel.app/
- Staff entry: https://nnk-demo.vercel.app/login?mode=staff
- Patient access request: https://nnk-demo.vercel.app/register
- Vercel deployment: `dpl_FFd4axYeG3nHjsLNo2gSFtH3Xwj4` (READY).
- Deployment URL: https://nnk-demo-pl683sg0r-kostas-projects-64af0b06.vercel.app
- Database: isolated `nnk_demo` and `nnk_demo_private` schemas in the existing Supabase demo host; private `nnk-demo-results` bucket.

## Verification

- Production build, scoped ESLint, TypeScript through the production build, and `git diff --check` passed.
- Dependency audit reported zero vulnerabilities after the framework and dependency updates.
- Public production alias returns HTTP 200 without authentication; `/demo` redirects to the home page.
- Role/RLS checks passed for patient isolation, assigned doctor access, appointment conflicts, secretariat approval/cancellation, private PDF release, and announcement drafts/publication.
- Access checks passed for the private queue, atomic approval, recovery after interrupted provisioning, existing-account protection, one-use activation, personal password setup, setup gates, and the booking destination.
- CAPTCHA checks passed for missing, tampered, expired/wrong-purpose, and replayed proofs, plus shared database rate limits. Live public submission was verified before reaching its hourly test limit. Subsequent live checks used a controlled fixture for that stage and did not bypass the public limit.
- The actual result endpoint returned a signed URL and a readable PDF after authorized release.
- Browser checks confirmed visible CAPTCHA UI, readable mobile login and article metadata, and the home cursor movement in both the hero and projected corridor. No horizontal overflow was observed at the tested desktop/mobile sizes.
- Built browser assets were checked for accidental exposure of the service-role key or CAPTCHA signing secret; neither was found.

Local checks: `scripts/test-demo.mjs` and `scripts/test-access.mjs`. These require private local settings and use fictional fixtures. Test accounts were cleaned up.

## Current limits

Email delivery awaits the hospital's domain/provider settings. The application does not report successful delivery without a configured sender. Demo administrators receive a private activation link for testing; patients choose their own password. Passwords are not sent by email.

Patient feedback questionnaires remain explicitly marked previews and do not claim to submit or save responses. The shared Supabase host still shares Auth administration and quotas with the other application. The presentation uses fictional data only.

## Browser previews

- `docs/previews/demo-home-live.jpg`
- `docs/previews/demo-home-corridor-live.jpg`
- `docs/previews/demo-login-mobile.jpg`
- `docs/previews/demo-patient-live.jpg`
- `docs/previews/demo-secretariat-live.jpg`
- `docs/previews/demo-doctor-live.jpg`

Private demo credentials are stored only in the ignored `.demo` directory. Deployment excludes private settings, demo credentials, scripts, SQL sources, and documentation.

## Dashboard appearance update

The latest deployment selectively transfers the dashboard appearance from `origin/codex/dashboard-ui-desktop-20261119` while retaining the current application behavior. It also uses the public site's hospital emblem in the shared staff/patient sidebar. Details and preserved implementation are recorded in `docs/demo/dashboard-ui-transfer.md`.

TypeScript, scoped ESLint, the production build and 29 role-based access/navigation checks passed. Desktop and mobile browser checks covered the current forms, booking steps, account menu and navigation. The final production review confirmed the emblem and artwork loaded and the tested layouts had no horizontal overflow.
