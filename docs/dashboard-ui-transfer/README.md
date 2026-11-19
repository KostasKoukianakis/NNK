# Desktop dashboard UI reference - 2026-11-19

Branch: `codex/dashboard-ui-desktop-20261119`

This branch preserves the desktop dashboard frontend so it can be compared with
the more advanced laptop checkout. It is a source reference for selective UI
integration, not a complete application migration or a branch to merge wholesale.

The GitHub base is `bd82d7fb501b7733545b5767d3a26cb4ebf6b590`.
That version uses Supabase and does not contain the local API used by the desktop
dashboard. This reference deliberately does not add that backend. A standalone
build of this branch is not expected to work without the compatible backend and
session integration already present in the destination project.

## Included sources

- `src/components/workspace/`: staff and patient overview, sidebar/mobile menu,
  glass surfaces, animated shader backdrop, artwork, CMS, calendar, forms,
  tables, inbox and shared UI helpers. Staff and patient views share these files.
- `src/app/(admin)/` and `src/app/(patient)/`: dashboard layout and route wiring,
  except `portal/book/page.tsx`, whose existing booking flow is not transferred.
- `public/images/dashboard/`: both decorative WebP assets and their usage notes.
- `src/types/database.ts`: reference types consumed by the frontend.
- `src/lib/auth-navigation.ts`, `src/lib/constants.ts` and the FAQ/patient-page/
  site-settings content modules: frontend dependencies and content-editor shapes.
- `manifest.json`: original repository-relative paths, byte sizes and SHA-256
  hashes for all 52 copied files. Copies were verified against the desktop files.

No backend implementation, API route handlers, proxy, database migrations,
environment files, credentials, medical records, generated output, login changes,
package manifests or lockfiles are included in this change. Existing public
website pages are unchanged.

## Instructions for the agent on the laptop

1. Inspect the current checkout, its instructions and uncommitted work. Fetch
   `origin codex/dashboard-ui-desktop-20261119`. Use the fetched branch as a
   reference and preserve all current laptop edits.
2. Compare the corresponding frontend files. Bring over the desktop appearance:
   typography, colors, glass surfaces, backdrop, artwork, spacing, responsive
   layouts, tables, calendar styling and sidebar/mobile navigation.
3. Preserve the laptop's current routes, menu choices, permissions, business
   rules, API calls, types, forms, actions and newer functionality. Port visual
   changes into those implementations. Do not replace whole mixed UI/logic files
   just because they have the same path. Keep laptop-only options visible and
   working. Treat the route wrappers, shared helpers and type/content files as
   compatibility references when the destination already has newer versions.
4. Preserve the destination authentication/session implementation. In the
   desktop source, the type-only `SessionUser` import from `@/lib/backend` means
   `{ id: string; role: 'patient' | 'doctor' | 'admin' | 'it'; permissions: string[] }`.
   The layouts call desktop `requireStaff`/`requireSession`; map these to the
   laptop's existing session guards. Do not weaken access checks or introduce a
   second backend to reproduce the appearance.
5. Review required imports against the installed dependencies. The backdrop uses
   `@shadergradient/react`, `@react-three/fiber`, `three` and `framer-motion`.
   Other components use `lucide-react` and `@tanstack/react-query`. Match the
   destination's dependency versions and Next configuration; do not copy a full
   package file or downgrade packages. Existing desktop Next configuration uses
   `transpilePackages: ['@shadergradient/react']`.
6. Keep the exact artwork filenames. The two layouts supply artwork availability
   to `WorkspaceShell`; its icon fallback and reduced-motion/static backdrop
   must continue working. Preserve the current booking page and public site.
7. Run the destination's TypeScript/lint checks, then verify dashboard roles,
   navigation and desktop/mobile layouts with its current backend. Review the
   resulting diff to confirm that only the intended frontend changes are made.

Suggested fetch command (does not change the current working files):

```sh
git fetch origin codex/dashboard-ui-desktop-20261119
```

Inspect a reference file without replacing the local version:

```sh
git show origin/codex/dashboard-ui-desktop-20261119:src/components/workspace/shell.tsx
```

Do not use a wholesale merge, reset, or restore of the reference branch over the
laptop checkout. The destination has progressed independently.

## Verification of the exported source

Before export, the complete desktop checkout passed TypeScript
(`tsc --noEmit --incremental false`) and scoped ESLint
(`eslint src/components/workspace`). Every copied file was verified byte for
byte with SHA-256. These checks apply to the original desktop application;
they do not establish compatibility with the laptop backend or the older
Supabase application at the branch base.
