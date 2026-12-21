# NNK Strapi operations

Requires Node 24 LTS, npm, Docker Compose and an isolated PostgreSQL 17 service.
The CMS and frontend have independent package locks. Never point NNK at the
Let's Drive database or copy its credentials. See `architecture.md` for limits.

## Local setup

```sh
npm ci
npm --prefix cms ci
node cms/scripts/setup-local.cjs
# Skip setup-local if cms/.env already exists; it deliberately refuses overwrite.
docker compose --env-file cms/.env -f compose.cms.yaml up -d postgres
npm run cms:export
# Optional, authorized inbox export, private output only:
node scripts/export-cms-content.cjs --read-legacy --include-submissions
cd cms
npm run seed
npm run build
npm run start
```

In another terminal, at the repository root, `npm run dev:strapi` starts the
connected website at http://localhost:3122. Admin is http://localhost:1338/admin.
The local helper reads CMS secrets without printing them and leaves `.env.local`
unchanged. Export and seed outputs are in ignored `.demo/`; the generated local
admin credential file is mode 0600. It is not a hospital production account.

The exporter reads public NNK content and, only with the explicit inbox flag,
NNK submissions. It does not write to the legacy backend. The seed skips existing
content rather than overwriting editor changes. Public departments and staff are
read from the current NNK catalog. The historical pnevmonologiko spelling is
normalized to the existing canonical pneumonologiko route, with a permanent
frontend redirect; the documented surgery service is retained. For an empty production instance,
use the reviewed migration snapshot; do not seed fake articles or test accounts.

## Container deployment

`docker compose --env-file cms/.env -f compose.cms.yaml up -d --build` provides
Strapi and PostgreSQL. The CMS binds only to loopback port 1338, and PostgreSQL
only to loopback port 55431. Put an approved HTTPS reverse proxy in front of CMS;
keep database access private. Replace `CMS_PUBLIC_URL` before production use.
The reverse proxy must overwrite client-supplied forwarded IP headers and forward
trustworthy client addresses to Next, since form limits use that identity.

The uploads volume starts empty. If restoring an existing database, restore its
matching uploads before enabling the website. For a local host-seeded setup:

```sh
docker compose --env-file cms/.env -f compose.cms.yaml cp cms/public/uploads/. cms:/app/public/uploads/
```

Use the native CMS transfer mechanism or an approved PostgreSQL dump plus the
matching uploads snapshot for production migration. Raw seed execution inside
the container needs a deliberately mounted private export and original source
assets; these are intentionally excluded from the image. Never put backups,
legacy receipts, `.demo`, or environment files in a public deployment artifact.

## Activation and rollback

1. Provision the hospital-approved persistent host, database, uploads storage,
   HTTPS hostname and operational owner. Resolve/evaluate dependency advisories.
2. Import content and any final legacy form delta into the isolated destination.
   Verify counts, article IDs, images, publication state and staff roles.
3. Set Next server values `NNK_BACKEND=strapi`, `STRAPI_URL`, `STRAPI_ADMIN_URL`,
   `NNK_STRAPI_INTEGRATION_SECRET`, `NNK_ANTIBOT_SECRET`, and `NNK_SITE_URL`.
   The integration value must match the CMS server's `NNK_INTEGRATION_SECRET`.
   No value ending in SECRET is a NEXT_PUBLIC variable.
4. Build and verify a preview against that destination: both languages, mobile,
   publish/unpublish, all six form types, private inbox and media/video ranges.
5. Promote the verified frontend. Keep mail disabled until sender/domain/SMTP
   delivery and recipient ownership are confirmed. Agree a brief form write
   freeze for cutover, or perform a final delta export to avoid split inboxes.
6. Retain the old backend read-only during the agreed rollback period. Reverting
   `NNK_BACKEND` selects it again, but first reconcile any new Strapi receipts;
   a flag rollback alone does not copy data back.

No new public CMS hosting or paid service has been provisioned by this change.
The Vercel frontend cannot run the long-lived Strapi/Postgres services itself.

## Mail and persistence

SMTP host, port, TLS mode, username/password and `EMAIL_FROM` are CMS environment
values. Recipients/templates live in native email settings. Enable both the CMS
setting and `EMAIL_DELIVERY_ENABLED=true`. Domain DNS/SPF/DKIM/DMARC and a real
send/receive check remain operational tasks. Stored answers never go into email.
Inspect `notificationStatus`, `notificationAttempts` and `notificationNextAttemptAt`
for failures. Five failed attempts stop automatic retries. Before manually resetting
a failed item to pending, investigate delivery and potential duplicate receipt by SMTP.

Back up PostgreSQL and uploads together with restricted access. Keep encryption
and signing secrets in a managed secret store, separate from documents and source.
A complete restore requires the matching application/schema version, uploads and
server configuration. Do not remove Compose volumes to update the application.
The hospital must set retention, deletion authority, backup frequency and recovery
targets. No recovery SLA or restore result has been assumed.

## Verification

Stop the standalone CMS first; the integration test owns port 1338 and creates
only synthetic fixtures. Keep the connected frontend on port 3122 running.

```sh
npm --prefix cms run build
node cms/scripts/test-integration.cjs
npx tsc --noEmit
npm run build
npm audit
npm --prefix cms audit
```

Tests exercise native admin RBAC, draft/publish/unpublish, actual frontend content,
image conversion, private receipts, concurrency, immutable answers, notification
retry and all six protected forms. Synthetic users, pages, uploads and receipts
are removed. Transport-level production SMTP, production backup restoration,
production load, MFA/SSO and an independent pentest are not covered.
