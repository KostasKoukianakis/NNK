# Dashboard appearance transfer

Reference: `origin/codex/dashboard-ui-desktop-20261119`, commit `d92a7dc6deb84d4376c995bfb5dcf7f9360e9963`.

The reference's `docs/dashboard-ui-transfer/README.md` was read before integration. The branch was fetched and inspected without merging it into the working checkout. Current dashboard files were preserved separately for comparison with this task's edits.

## Integrated appearance

- Light glass sidebar, active navigation, account menu, rounded controls and translucent content surfaces.
- The public site's hospital emblem in the shared staff/patient brand link, as requested after the first visual review.
- Full-height mobile navigation with scroll containment, background inertness, Escape dismissal and keyboard focus containment. It closes when navigation commits and clears its state for subsequent visits.
- Blue shader backdrop using the installed dependencies, a static gradient during initial rendering, reduced-motion handling and an error fallback.
- Both original decorative WebP assets, retaining their filenames and vector fallbacks.
- Staff and patient overview composition adapted to the current server-fetched data. Existing appointment counts, pending appointment actions and upcoming visit lists remain available.
- Shared styling for current doctors, schedules, announcements, access issuance, results and account security forms. The booking page receives only a visual wrapper around its existing wizard.

The styling uses the destination's CSS module instead of importing the reference's global workspace styles into the public site.

## Preserved implementation

The current admin, doctor and patient roles, route guards, Supabase sessions, server actions, queries, API handlers, SQL, database types, dependencies and Next configuration remain in place. No reference-only routes, roles, backend calls or content editors were introduced.

All existing navigation destinations remain: `/admin`, `/admin/appointments`, `/admin/results`, `/admin/announcements`, `/admin/doctors`, `/admin/users`, `/admin/profile`, `/portal`, `/portal/book`, `/portal/appointments`, `/portal/history`, `/portal/results` and `/account/security`, with their existing role visibility.

A SHA-256 comparison confirmed that the recorded backend/auth/query/API/SQL/type/configuration files and `AppointmentWizard.tsx` were unchanged during the transfer. Existing account approval, activation feedback and password controls were not replaced.

## Verification

- TypeScript and scoped ESLint passed.
- Production build passed.
- 29 authenticated route and navigation checks passed across secretariat, doctor, patient and anonymous sessions, including denied cross-role routes.
- Desktop staff/patient overviews and mobile access-management forms were inspected with the current backend.
- The existing mobile booking wizard loaded real available slots and reached its confirmation step without submitting a new appointment.
- Mobile navigation opening, account controls, Escape dismissal, focus restoration and background inertness were inspected. Tested desktop and phone views showed no horizontal page overflow.

Preview files are under `docs/previews/dashboard-transfer-*.jpg`. They contain only fictional demo identities.

## Live deployment

Published on 2026-11-19 at https://nnk-demo.vercel.app with deployment `dpl_FFd4axYeG3nHjsLNo2gSFtH3Xwj4` (READY).

The production staff overview and doctors/schedules screen were verified with the existing demo session. The hospital emblem loaded successfully in the desktop sidebar and the full-screen phone menu. The overview artwork loaded, navigation remained usable, and neither tested layout had horizontal overflow. Final screenshots are `docs/previews/dashboard-transfer-live-desktop.jpg` and `docs/previews/dashboard-transfer-live-mobile.jpg`.
