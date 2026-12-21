# Validation, 21 December 2026

The new backend was validated against an isolated NNK PostgreSQL 17 database,
Strapi 5.67.0 on Node 24.24.0, and a connected local Next.js frontend.
This does not describe a completed independent pentest.

## Passed

- Strapi admin production build and Docker image build.
- Production-mode CMS in Docker with dedicated database and uploads volume.
- Unsupported text/active file types are refused by the upload MIME allowlist.
- Actual authenticated multipart upload in the container: PNG converted to WebP,
  thumbnail and 480/960/1600 variants; the synthetic upload was removed.
- Next production build in CMS mode and in the current legacy demo mode.
- TypeScript and scoped ESLint on the CMS adapters and changed core components.
- HTTP smoke over all 66 seeded page routes: no failed response.
- Final directory reconciliation: 21 unique published department slugs, two
  published public staff profiles, no orphaned department associations. Historical
  spelling is redirected, and unchanged placeholder profiles were unpublished.
- Native admin API login, editor/reviewer role separation and denied public CRUD.
- Native draft/save/publish/unpublish and corresponding public API/frontend changes.
- Native news publication, actual Markdown article rendering including inline CMS images, and future-date exclusion.
- Concurrent identical receipts create one row; conflicting payloads are refused.
- Original answers remain immutable; reviewers can update handling status/notes.
- Durable rate counters and single-use CAPTCHA consumption.
- All six Next form types submit into the CMS; replayed proof is refused.
- Video media proxy returned HTTP 206 with exactly the requested 1024-byte range.
- Global and form-specific CMS recipients/templates, minimal notification content, persisted failure/backoff,
  successful retry, concurrent claiming and no resend after success. Delivery was
  simulated at the mail service boundary; this was not a real SMTP/domain test.
- Legacy dashboard/account redirects and discontinued appointment/result APIs in
  CMS mode; current demo security-header and opt-in map checks in legacy mode.
- Browser inspection of CMS sign-in and connected hospital page at desktop and
  narrow/mobile layout: images loaded, no horizontal overflow in the inspected view.
- Every final handover DOCX page rendered with bundled LibreOffice and inspected:
  four technical pages and three pentest pages. PDFs match those renders.

Synthetic users, pages, receipts and uploads created by tests were removed. The
private local admin credential remains only in ignored `.demo/strapi-admin.json`.
Raw test output stays in ignored `.demo/`; no patient data was used for testing.

## Dependency findings

The frontend audit reports **0** vulnerabilities. The CMS audit reports
**28** affected dependency entries: **13 high**, **15 moderate**, no critical.
Counts include affected parent packages and do not mean 28 independent flaws.
`dependency-audit.json` lists the direct advisory entries and source links.

A compatible semver 7 update was applied. Strapi's separate users-permissions
plugin was removed; native admin authentication is retained. Remaining findings
include React Router, koa-body/koa-session's older Zod, glob/minimatch, css-what
and the MCP server dependency. Some fixes require dependency major changes or
upstream framework changes. No unsupported major override or automatic Strapi
4 downgrade was used to mask the report.

These findings require remediation or an explicit deployment-specific security
assessment before production sign-off. The fact that a package is indirect,
build-related or unused by a particular page is not treated as an automatic
exception. Repeat the audit for the final deployment lockfiles.

## Still outstanding

Hospital-approved persistent public hosting, real HTTPS/domain configuration,
actual SMTP delivery, final staff accounts, retention/deletion policy, production
backup restoration, traffic/load validation and the independent pentest.
The current public demo has not switched to Strapi.

## Native NNK admin appearance

The separate custom workspace and generic editors have been removed. Administration
uses native Strapi screens with NNK theme tokens, logo and font. The old `/admin/nnk`
route redirects to Content Manager; the normal `/admin` home is native Strapi.
Tutorial prompts and release notifications are disabled in the admin configuration.
Previous backend/API validation remains applicable; no models, stored content or
permissions were changed by this presentation update.

Native production admin build passed. Browser checks confirmed that old workspace
URLs redirect to Content Manager, the custom dashboard is absent, department rows
load and native Media Library displays the existing assets. Computed styles confirm
NNKSource is loaded and applied to the admin root. The current version runs locally
from native Strapi; the Docker image has not been rebuilt for this update.

## Page content materialization

All 66 existing public page records were populated with 2,896 text entries and
159 image/video references from the connected frontend's rendered main content.
Shared copy and the common media record remain fallbacks. A private JSON backup
of draft/published page records was written before the import. Existing page
values are preserved; an unrelated edited draft is never published by the importer.

- `node scripts/export-cms-content.cjs --capture-pages` captures the running local
  frontend and current public CMS values into ignored `.demo/cms-seed.json`.
- `node cms/scripts/hydrate-pages.cjs` previews additions; `--apply` creates a backup
  and adds missing text/media to existing pages. Run this after the initial seed.
- A repeated preview returned zero changed pages after applying the import.
- `node cms/scripts/verify-pages.cjs` passed on 66/66 routes: captured text values
  and media URLs match the public CMS response, and main-content text is identical
  to the pre-import rendered snapshot.
- `node --test cms/scripts/test-page-content.cjs` passed both tests for route
  extraction/form steps and page overrides of shared/directory text and images.
- Native production build passed. Browser inspection of `/about` confirmed
  98 text components and 17 populated media components, including a linked WebP.

This verifies the rendered main-content snapshot, not every possible interactive
state or a visual page-builder preview. Header/footer remain shared, and generated
3D geometry is still implemented in the frontend. The public Vercel demo has not
been switched to this local CMS.

## Native page hierarchy

The local database now contains the frontend page hierarchy using native parent /
children relations and navigation order. A private backup was saved before applying
the 66-page mapping; 58 pages have a parent. Regenerate its plan with
`node scripts/export-cms-content.cjs --hierarchy-only`, then preview with
`node cms/scripts/sync-page-hierarchy.cjs`; `--apply` saves the mapping and native
Content Manager layout. Treat subsequent runs as explicit resynchronization from
frontend definitions; they replace CMS hierarchy choices, not page content.

- Production build and three hierarchy unit tests passed.
- Integration checks passed for all 66 draft and published parent/children sets,
  existing content-editor field permissions, valid reparenting and rejection of
  self/descendant cycles. Synthetic pages were removed afterwards.
- Repeated synchronization preview returned zero changed records.
- Browser checked parent/order columns, the surgical sector's seven children and
  opening a child in the native relation editor. Existing personal column choices
  require **View settings → Reset** to adopt the new defaults.
- Parent/order fields are included in the existing NNK content-editor role; role
  assignments and inbox/email access remain unchanged.

## Navbar tree in Pages

The former flat Pages index is now a collapsible tree at the same native collection
URL. Native Content Manager navigation and editors remain in place. The six root
branches and their descendants come from the actual frontend navbar definitions,
including links that share a document and external booking destinations. Remaining
CMS pages are available below the main navbar tree.

Production build and three tree unit tests passed (root order, nested branches,
shared document placements, external links, extra records and ancestor-preserving
search). Browser verified expanding Organization → DIU → Surgical sector and
Nursing, searching the nursing director, opening the native editor and returning
with the expanded branches preserved. No content or permissions changed.
