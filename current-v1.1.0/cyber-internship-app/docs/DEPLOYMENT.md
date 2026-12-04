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

For this existing static application, Cloudflare Pages Free is the recommended host. Connect the private GitHub repository through Pages Git integration. Use the app folder as the root directory and keep `main` as the production branch.

Suggested settings:
- Repository: `ShashankD210/DGTSCyberSecurityInternship`
- Root directory: `current-v1.1.0/cyber-internship-app`
- Production branch: `main`
- Build command: blank (this app can be served as static files)
- Build output directory: `.`
- Preview deployments: enable for pull requests / feature branches
- Public entry: `_redirects` routes `/` to `/landing.html`

The `_headers` file in this folder contains a restrictive CSP and baseline response headers. Cloudflare Pages applies this file at the edge; GitHub Pages does not. Verify the actual deployed response headers with browser developer tools or an HTTP header inspection before declaring the control effective.

**Do not point production at the feature branch.** Create the Pages project and test the feature-branch preview first. Change the production URL only after the release has passed the checklist below. The Cloudflare account/project and DNS have not been configured by this repository change.

Free-plan caveats: Pages currently documents 500 builds per month and one concurrent build. Static asset requests are free and unlimited; any Pages Functions/API requests use Workers quotas. Provider terms and limits can change.

For the decision rationale and alternatives, see [the root hosting decision](../../../PLATFORM_RECOMMENDATION.md). For the target design, see [ARCHITECTURE_TARGET.md](ARCHITECTURE_TARGET.md) and [SECURITY_ARCHITECTURE_TARGET.md](SECURITY_ARCHITECTURE_TARGET.md).
