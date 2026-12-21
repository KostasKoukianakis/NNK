# Deployment record, 21 December 2026

The frontend integration code was deployed and promoted to:
https://nnk-demo.vercel.app/

- Deployment: `dpl_DAK3J5U9TRmgi5bJyeQMgQ833mnS`
- Immutable URL: https://nnk-demo-agh8x8ffe-kostas-projects-64af0b06.vercel.app
- Status at verification: Ready, promoted.
- Public hospital/news pages: HTTP 200.
- Staff login: HTTP 200 on the existing backend.
- CMS content adapter endpoint: HTTP 404 while CMS mode is inactive.
- Patient portal/book: HTTP 307 to the approved external provider.
- Live security headers and map opt-in checks passed.
- The historical /departments/pnevmonologiko spelling redirects permanently to
  /departments/pneumonologiko. The migrated directory keeps one canonical entry.

This publishes the adapter code without activating an unreachable Strapi host.
The current public demo continues to use its existing backend. No CMS secrets,
CMS dependency tree, database, seed snapshot, private credentials or uploads
volume were included in the frontend deployment.

The new CMS runs separately on the development machine in Docker, with a
loopback-only admin endpoint at http://localhost:1338/admin and a connected
local frontend at http://localhost:3122. These are not public hospital URLs.
A persistent approved CMS host is still required for public activation.
