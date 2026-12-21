# ΝΝΚ — Ναυτικό Νοσοκομείο Κρήτης

Δημόσιος ιστότοπος και dashboard προσωπικού για το Ναυτικό Νοσοκομείο Κρήτης (Σούδα, Χανιά).

Τα ραντεβού και οι λογαριασμοί ασθενών εξυπηρετούνται από τον εξωτερικό πάροχο.
Οι φόρμες αποθηκεύονται στο dashboard. Οι παλαιότερες μονάδες patient portal
παραμένουν στον κώδικα και περιγράφονται χωριστά στην τεχνική παράδοση.

## Τεχνική παράδοση και έλεγχος ασφάλειας

- Τεχνικές προδιαγραφές και πλαίσιο pentest: `docs/handover/2026-12-21/`.
- Κατάσταση προετοιμασίας και τοπικοί έλεγχοι: `docs/handover/2026-12-21/readiness.md`.
- Τρέχουσα εγκατάσταση και επαλήθευση δημοσίευσης: `docs/demo/deployment.md`.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- Supabase (Postgres, Auth, RLS, Storage)
- TanStack Query, Zustand, Zod, React Hook Form, Framer Motion

## Setup

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with the project URL and publishable key from the Supabase dashboard. Until those exist, public pages render from local catalog fallbacks so the site is reviewable.

## Database

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Run `supabase/seed.sql` for NNK clinics and guidelines.

Roles live in `public.users.role`, never in `user_metadata`. New Auth users get a `patient` row via trigger.

These SQL instructions apply only to a dedicated hospital project. For the
existing shared demo, follow `docs/demo/README.md` and the generated
`supabase/demo/` scripts. Never apply the public installer to the shared project.
The local Supabase defaults are for fictional development data, not a production
authentication policy.

## Scripts

- `npm run dev` — local server
- `npm run build` — production build
- `npm run lint` — ESLint

Architecture: `ARCHITECTURE.md`. Visual tokens: `DESIGN.md`. Product intent: `PRODUCT.md`.

## Strapi CMS migration

The new backend lives in `cms/`, independently of the Next.js dependencies.
It provides native Strapi administration for public content, media, news,
directory data, form receipts, and notification settings. Patient bookings stay
with the external provider.

See [the CMS runbook](docs/cms/operations.md),
[the editor guide](docs/cms/editor-guide.md), and
[architecture and current limitations](docs/cms/architecture.md).
`NNK_BACKEND=strapi` activates the new adapter; the deployed demo keeps its
existing backend until a persistent CMS host is available. Do not activate that
flag against an inaccessible or empty CMS.
