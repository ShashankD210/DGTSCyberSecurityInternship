# Deployment and operations

## What you are deploying
Four static files plus content mirrors: `index.html`, `assets/styles.css`, `assets/data.js`, `assets/app.js`. No build step. The `content/`, `docs/` and `tests/` folders do not need to be published.

## Run locally
```
cd cyber-internship-app
python3 -m http.server 8080
# open http://localhost:8080
```
Use a local server rather than opening the file directly, so the Content Security Policy behaves like production.

## Deploy (pick one)

| Host | Steps |
|---|---|
| GitHub Pages | Push the repository, Settings, Pages, deploy from branch `main`, folder `/` (or copy the four files to `docs/` on another branch). Headers cannot be customised, so the meta CSP is the only policy |
| Netlify or Cloudflare Pages | Connect the repository, no build command, publish directory `.`. Add the headers below in `_headers` |
| nginx | Serve the folder over HTTPS and add the headers below |
| S3 plus CloudFront | Private bucket, CloudFront origin access control, a response-headers policy with the headers below |

### `_headers` file (Netlify, Cloudflare Pages)
```
/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
/assets/*
  Cache-Control: public, max-age=3600
```

### nginx snippet
```
add_header Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options nosniff always;
add_header Referrer-Policy no-referrer always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
```

Host this app on its own origin or sub-domain. Everything on the same origin shares `localStorage`.

## Release checklist
1. Edit content in `assets/data.js` (and code in `assets/app.js`).
2. Regenerate the JSON mirrors (see README).
3. Run `npm run test:all` (smoke, behaviour with accessibility scan, offline).
3a. Change `CACHE` in `sw.js` (for example `cyberint-v1.1.1`) so old cached copies are dropped. Serve `manifest.webmanifest` as `application/manifest+json` and `sw.js` with `Cache-Control: no-cache` (already in `_headers`).
3b. For artifact-style single-file hosting run `npm run build:hosted`; it writes `../hosted/index.html`.
4. Walk the security review checklist (`SECURITY_ARCHITECTURE.md`, A9).
5. Re-check changed links on their official pages; update the check date.
6. Deploy; confirm the response headers on the live URL.

## Recurring operations
| Every | Task |
|---|---|
| Release | Steps above |
| 3 to 6 months | Re-check the link directory and the fast-ageing items in `CONTENT_MAP.md`; run commands once in a fresh Kali VM |
| New browser version | Run the smoke test again |
| Anything reported by a learner | Triage within a week; wrong or unsafe instructions the same day |

## Backups and data
There is no server data to back up. Learners back up their own progress with the Tracker page's copy and restore. The source repository is the backup of the product.

## Monitoring
Static hosting gives you request counts and error rates from the host. The app has no telemetry by design; if you add any, update the privacy statement and the CSP (`connect-src`).


## Recommended zero-cost host: Cloudflare Pages

For this static application, Cloudflare Pages Free is the recommended host. The repository already has a GitHub Actions + Wrangler deployment job targeting the Pages project `dgts-cyber-internship`. Keep this as the single production deployment path; do not also enable automatic Git integration deployments for the same branch.

Current pipeline configuration:
- Production branch: `main` only.
- Build command: `npm run build:pages`.
- Generated output: `current-v1.1.0/pages-dist` (minimal multi-file artifact; excludes tests, docs and build tooling).
- Deployment: Wrangler Pages deploy from GitHub Actions.
- Required GitHub Actions secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- Feature branch / pull requests: validation only; no production deployment.
- The build script copies Cloudflare `_headers` and `_redirects` configuration into the deployment output.

Before enabling production deployment:
1. Create the Cloudflare Pages project named `dgts-cyber-internship`.
2. Create a narrowly scoped API token with Pages deployment permission and add it as `CLOUDFLARE_API_TOKEN`.
3. Add the Cloudflare account ID as `CLOUDFLARE_ACCOUNT_ID`.
4. Confirm the Pages project exists and the first deployment completes.
5. Verify `/` redirects to `/landing.html`, login/app routes load, and assets are present.
6. Verify CSP, HSTS, nosniff, Referrer-Policy and Permissions-Policy on actual HTTP responses.
7. Test service-worker updates and offline behavior.
8. Keep GitHub Pages as fallback until all checks pass.

The current repository change prepares the deployment artifact and documentation. It does not create the Cloudflare project, configure account secrets or prove a successful live deployment. The workflow uses Wrangler; do not also turn on Cloudflare Git auto-deploy for this same production project unless the Wrangler path is intentionally retired.

Static asset requests are free and unlimited under the current Pages plan; the Free plan currently allows 500 builds per month and one concurrent build. Provider limits and terms can change. Pages Functions/API requests consume Workers quotas.

For platform rationale and alternatives, see [the root hosting decision](../../../PLATFORM_RECOMMENDATION.md). For the target design, see [ARCHITECTURE_TARGET.md](ARCHITECTURE_TARGET.md) and [SECURITY_ARCHITECTURE_TARGET.md](SECURITY_ARCHITECTURE_TARGET.md).


## Automated post-deployment verification

After Wrangler publishes the production artifact, GitHub Actions runs `scripts/verify-pages-deployment.js` against `https://dgts-cyber-internship.pages.dev`. The check retries briefly to allow edge propagation, then verifies:

- The site root redirects to `/landing.html`.
- Landing, login and application entry routes return successful responses with non-empty HTML.
- The session UI JavaScript asset is reachable.
- Every checked response includes CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy and Cross-Origin-Opener-Policy headers.

To check another Pages URL locally, set `DEPLOYMENT_URL` and run:

```bash
DEPLOYMENT_URL=https://your-project.pages.dev node scripts/verify-pages-deployment.js
```

A successful deployment upload is not considered a verified release unless this smoke test also passes. The check validates the default `pages.dev` hostname; repeat the same checks against any custom domain after DNS and TLS are configured.
