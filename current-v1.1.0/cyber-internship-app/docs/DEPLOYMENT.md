# Deployment and operations

**Status:** Current deployment guidance for the static educational demo. The root-level `CLOUDFLARE_DEPLOYMENT_RUNBOOK.md` is the authoritative account-provisioning and release runbook.

## Deployment model

Use the repository's single production path:

`feature branch / pull request → GitHub Actions validation → reviewed main → Wrangler → Cloudflare Pages`

- Provider: Cloudflare Pages (static hosting only).
- Project: `dgts-cyber-internship`.
- Production branch: `main`.
- Build command: `npm run build:pages`.
- Publish directory: `current-v1.1.0/pages-dist`.
- Workflow: `.github/workflows/pages.yml`.
- GitHub Actions production environment secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

Do not configure a second automatic Cloudflare Git deployment for the same production branch. The workflow intentionally blocks deployment if the production environment secrets or Pages project are unavailable.

## Local development

```bash
cd current-v1.1.0/cyber-internship-app
npm ci
python3 -m http.server 8080
```

Open `http://localhost:8080/landing.html`. Use a local HTTP server rather than opening the file directly.

## Validation before release

```bash
npm run test:all
npm run build:pages
npm run check:security-config
```

Run these commands from `current-v1.1.0/cyber-internship-app`. The GitHub Actions workflow also validates JavaScript syntax, required files, browser regression tests, and the generated Pages artifact. The separate security workflow runs CodeQL and dependency checks.

The Pages artifact is generated at `pages-dist/`. It should contain the application entry points, assets, `_headers`, `_redirects`, and `.well-known/security.txt`, but must exclude tests, internal docs, build scripts and package manifests.

## Security headers

The canonical Cloudflare Pages policy is maintained in the app's `_headers` file. Do not copy old header examples from archived instructions. In particular:

- Keep CSP restrictive and do not add `unsafe-eval`, wildcard script sources, or broad connect sources to make a failing page work.
- Keep `connect-src 'none'` while the static demo has no enabled cloud integration.
- Keep HSTS at the currently configured host scope. Do not add `includeSubDomains` or preload until every covered hostname is confirmed HTTPS-ready.
- Verify actual response headers after deployment; a configuration file alone is not proof that the host is serving them.

## Production acceptance

After deployment, verify:

1. `/` redirects to `/landing.html`.
2. Landing, login and application routes return successful HTML responses.
3. Required assets, manifest and service worker load successfully.
4. CSP, HSTS, `X-Content-Type-Options`, Referrer-Policy, Permissions-Policy and Cross-Origin-Opener-Policy are present on actual responses.
5. Browser console, mobile layout, service-worker update and offline behavior are acceptable.
6. The deployed commit SHA is recorded and rollback to the last known-good deployment is available.

The workflow runs `scripts/verify-pages-deployment.js` against `https://dgts-cyber-internship.pages.dev` after deployment. A successful artifact build is not a successful production release until the live smoke test passes. Repeat acceptance checks against any custom domain.

## Hosting and data limitations

Cloudflare Pages hosts static files; it does not provide authentication, server-side authorization, private learner records or a database. Browser-local login is demonstration-only. Firebase cloud sync remains disabled and Firestore rules deny all access. The Worker/Supabase backend is a separate, unprovisioned foundation and is not connected to this app.

Use the app only as a public educational demo until managed authentication, server-enforced authorization, database row-level security, privacy/retention/deletion processes, tested backups and incident response have passed their documented release gates. Do not enter real personal, confidential, credential or regulated information.

For Cloudflare account setup, environment secrets, branch protection and rollback steps, follow [the root Cloudflare deployment runbook](../../../CLOUDFLARE_DEPLOYMENT_RUNBOOK.md). For the platform decision, see [the root hosting recommendation](../../../PLATFORM_RECOMMENDATION.md).
