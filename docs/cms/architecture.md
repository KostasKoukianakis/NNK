# NNK CMS architecture

Status: 21 December 2026. Strapi migration implemented and exercised locally.
The public Vercel demo has not been switched to Strapi.

## Services and boundaries

- Next.js 16.4.6 / React 19.2.8 remains the public website. It can stay on Vercel.
- Strapi 5.67.0 / React 18 is a separate Node 24 application in `cms/`.
- Dedicated PostgreSQL 17 and a persistent uploads volume belong only to NNK.
- Administration retains native Strapi Content Manager editors, Media Library,
  profile and access settings, themed with the NNK logo, font and blue palette.
  Only the Pages collection index uses a collapsible tree matching the website navbar;
  links open the native editor. There is no separate dashboard or duplicate admin menu.
  Old `/admin/nnk` bookmarks redirect to native Content Manager. Native authentication,
  RBAC, Draft & Publish and uploads remain the source of behavior and permissions.
- Patient booking and registration continue at the external military provider.
- SMTP notifications contain an authenticated CMS link, never submitted answers.

`NNK_BACKEND=strapi` selects the backend. `STRAPI_URL` and
`NNK_STRAPI_INTEGRATION_SECRET` exist only on the Next server. CMS validates the
matching `NNK_INTEGRATION_SECRET` before writing receipts or protection counters.
No integration secret is serialized into the client or public content endpoint.

In CMS mode the proxy redirects `/admin`, `/login`, `/account` and `/auth` to
`STRAPI_ADMIN_URL`. Old appointment/result APIs return 410. Legacy privileged
Supabase access throws, account resolution returns no legacy account, and
protected server actions redirect to the CMS. The old implementation remains
for the inactive migration/rollback mode; its routes must not be re-enabled
accidentally in production.

## Native content models

| Model | Purpose |
| --- | --- |
| Pages | Route, title, SEO, bilingual text overrides, image/video slots, link replacements and extra sections |
| Shared texts | Existing layout/component copy, grouped by source module, with Greek and English fields |
| News and publications | Title, summary, category, date, featured flag, cover and Markdown body in both languages |
| Site settings | Hospital contacts, booking links and optional replacement primary navigation/footer links |
| Departments and clinics | Name, description, floor, telephone, sector, order and photograph |
| People | Published staff profile and department association; no patient records |
| Form inbox | Immutable original answers, handling status, internal notes and email delivery status |
| Email rules by form | Optional recipients, subject, template and enable flag per form, inheriting global defaults |
| Email notifications | Enable flag, recipients, subject, plain-text template and reply-to; no SMTP credentials |

Public content models use native Draft & Publish. The website explicitly queries
published documents and excludes future-dated articles. Removing publication of
a CMS-managed page makes that route unavailable. New informational pages use
`/p/<path>` and the native sections editor. New sections append below the existing
page layout. Existing designed sections retain their structure: editing them
changes their copy/media without turning them into a general visual page builder.
Existing page records now contain the rendered main-content strings and linked
images/videos for that route. Shared groups remain fallbacks and hold global copy;
page fields take precedence, including over department text/image defaults.
Server-rendered route capture excludes the header/footer and other pages' imported
service definitions. Questionnaire definitions also supply their later steps.

Pages also have native self-referencing `parent` / `children` relations and
`navigationOrder`. The current frontend menu and sector definitions supply the
initial hierarchy: 66 pages, 58 with parents. Repeated links and anchors do not
create duplicate pages or self-relations. Native Content Manager shows the parent
column, ordering and inverse children; children are read-only and are changed by
editing the child's parent. Document middleware rejects self/descendant cycles.
The hierarchy organizes CMS records; existing frontend menu composition remains
in its current source definitions, so CMS reparenting does not rebuild those menus.
The Pages index renders the actual navbar placements rather than a flat parent
column, including repeated links to the same page. Its generated `navigation.json`
comes from the frontend `PRIMARY_NAV` and `MENU` definitions via
`node scripts/export-cms-navigation.cjs`; regenerate it when navbar code changes.
An explicitly configured Site settings navigation replaces those roots just as it
does on the website. Authenticated native list APIs resolve paths to document IDs;
no new CRUD or public admin API is introduced.
The stable `source` text identifies the original rendering location and should
not be changed. Fixed-layout rearrangement still requires development.

Existing article IDs and external links are preserved. Export/import tooling is
idempotent and does not replace editor changes on subsequent runs. The optional
private legacy inbox export is scoped to the NNK schema, not shared Auth or other
applications. The initial import contained no existing form receipts.

## Public and private API

Only `/api/website/content`, `/articles` and `/directory` expose explicitly
selected public fields. Generic content CRUD routes are intentionally absent.
Private receipt, attempt-counter and CAPTCHA-consumption endpoints use a
server-to-server secret. Native admin RBAC controls the content manager.
The separate public users-permissions plugin is disabled and not installed.

Submissions are validated and bounded in Next, checked with the established
ALTCHA library, then persisted in Strapi. PostgreSQL uniqueness/advisory locks
provide receipt idempotency even for concurrent requests. Durable counters and
single-use proof hashes are shared between instances. Original answers cannot
be edited or deleted through the native document API; retention/deletion needs
an authorized database operation and an agreed hospital retention policy.

Native `NNK Content editor` has public content/media permissions and no inbox
access. `NNK Form reviewer` can read answers and change only `handlingStatus` and
`notes`. Super administrators configure accounts and email settings. Bootstrap
creates these roles; it does not assign hospital staff to them automatically.
Strapi enterprise audit logs, SSO and MFA are not claimed as implemented.

## Media and email

Uploads allow the supported raster formats, MP4 and public PDF; HTML, script
and SVG uploads are refused. Raster uploads, including replacement uploads, are converted to WebP before
publication, capped at 2400 pixels and given 480/960/1600 responsive variants.
Unconverted temporary originals stay outside public uploads and are removed.
Existing source assets remain in the website repository for rollback. The Next
image helper and a restricted uploads proxy serve CMS media. Video byte ranges
are forwarded. Arbitrary remote URLs are not accepted by that proxy.

Both `EMAIL_DELIVERY_ENABLED=true` on Strapi and the native email setting must
be enabled. SMTP credentials remain server environment values. Optional form-specific rules override recipients, subject, message and reply-to; a disabled rule suppresses that form. Notifications
are claimed durably, retried with exponential delay up to five attempts, and
marked sent/failed in the inbox. Entries received while delivery is disabled do
not send historical email automatically. An SMTP acknowledgement followed by a
process crash can produce a repeated notification; exactly-once email delivery
is not promised. The receipt remains the authoritative record.

## Current limitations and release gates

- A persistent hospital-approved CMS host, HTTPS hostname, database and uploads
  backup/restore procedure are still needed before the Vercel adapter is enabled.
- Mail transport was tested through the notification service with synthetic
  success/failure responses. A real domain/SMTP delivery test is still required.
- Current upstream Strapi dependencies have unresolved npm audit advisories.
  See `validation.md`; no production security clearance or pentest is claimed.
- Public reads currently use `no-store` for immediate edit/publish correctness.
  Request-level deduplication is used; CDN/content caching and webhook invalidation
  should follow a measured traffic requirement, rather than cache private data.
- Existing page content includes shared text groups. This preserves the designed
  website; it is not a drag-and-drop reconstruction of every original section.
- The local setup does not establish a production SLA, regulatory compliance,
  GDPR retention decision, disaster recovery result, or independent pentest.
