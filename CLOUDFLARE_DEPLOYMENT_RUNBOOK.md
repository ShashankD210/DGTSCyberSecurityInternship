# Cloudflare Pages deployment runbook

**Purpose:** Deploy the current static Cyber Internship Companion at zero hosting cost within the Cloudflare Pages Free plan.
**Status:** Preparation guide only. No Cloudflare account, project, DNS zone or deployment credential has been provisioned by this repository change.

## 1. Chosen deployment model

Use one deployment path only:

`GitHub feature branches / pull requests → GitHub Actions validation → reviewed protected main → Wrangler → Cloudflare Pages`

- Production project: `dgts-cyber-internship`
- Production branch: `main`
- Build command: `npm run build:pages`
- Build output: `current-v1.1.0/pages-dist`
- Deployment workflow: `.github/workflows/pages.yml`
- Do not also enable Cloudflare Git auto-deploy for the same production branch while Wrangler deployment is active.

Cloudflare Pages is serving static assets only in Phase 1. It does not add secure login, a database, server-side authorization or private learner records.

## 2. Account and project setup

1. Create/sign in to a Cloudflare account.
2. Create a Pages project named exactly `dgts-cyber-internship` if using the existing workflow.
3. Keep the production branch set to `main`.
4. Use the free `*.pages.dev` hostname to keep the hosting cost at zero. A custom domain registration is a separate cost.
5. Do not configure a database, Pages Function, Worker API or public learner-data endpoint for this static-only release.
6. Keep preview deployments separate from production. Do not use preview data for real learner information.

## 3. Deployment credential

Create a dedicated Cloudflare API token with the minimum permissions required to deploy the Pages project. Do not use the Global API Key.

In GitHub repository settings, add Actions secrets:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

The deployment job is gated by a GitHub Actions environment named `production`. Create that environment in repository Settings → Environments, restrict deployment branches to `main`, and require reviewer approval where your GitHub plan supports it. Store both secrets as **environment secrets** on `production` (not merely repository secrets), because the workflow reads them only after the environment gate is approved. Never print secrets in workflow logs, pass them as command-line arguments, or commit them to the repository.

Do not expose production secrets to pull-request code from forks. Keep workflow permissions minimal and production deployment restricted to the protected `main` branch.

## 4. Before first deployment

- [ ] Review and merge the pull request only after all required CI checks pass.
- [ ] Create the GitHub Actions `production` environment; restrict it to `main` and configure required reviewers where available.
- [ ] Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as `production` environment secrets.
- [ ] Protect `main`; require pull-request review and successful status checks.
- [ ] Confirm the Pages project exists and the project name matches the workflow.
- [ ] Confirm the two deployment secrets are configured.
- [ ] Confirm the Pages build artifact contains `index.html`, `landing.html`, `login.html`, `_headers` and `_redirects`.
- [ ] Confirm the artifact excludes tests, docs, scripts, package manifests, source maps containing secrets, local databases and development tooling.
- [ ] Confirm `.well-known/security.txt` is present in the deployed artifact.
- [ ] Confirm Firestore rules remain deny-all and cloud sync remains disabled.
- [ ] Confirm no production learner data or real credentials are present in the static app.

## 5. Post-deployment acceptance checks

After deployment, verify the actual public URL:

1. Landing page, login page and application routes load over HTTPS.
2. Browser console has no uncaught errors or mixed-content requests.
3. Response headers include the approved CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy` and a tested HSTS policy.
4. CSP does not require unsafe inline script/eval or wildcard origins. If the app still needs inline resources, refactor or use hashes/nonces rather than weakening the policy by default.
5. Service worker scope and cache version are correct; old assets are not served after deployment.
6. Offline behavior and local progress export/import work.
7. No anonymous Firestore calls, public API endpoints or privileged client secrets are present.
8. A rollback to the last known-good deployment is documented and tested.

Do not enable HSTS `includeSubDomains` or preload until every covered hostname is HTTPS-ready. Test CSP in report-only mode first if needed; enforce only after all application routes and required origins have been checked.

## 6. Cost and quota controls

- Review the provider's current Free-plan quotas before launch and monthly thereafter.
- Pages static asset requests are currently free/unlimited; Free-plan builds are limited (currently 500 per month and one concurrent build).
- Keep preview/build churn low; avoid unnecessary rebuild loops.
- Do not assume custom domains, email delivery, database backups, monitoring, or third-party services are free.
- If a future Worker/API is added, set a spending limit where supported and define behavior when quotas are exhausted.
- If a future database is added, schedule exports and test restoration; free-tier service is not a backup or SLA.

## 7. Rollback

1. Stop further production deployments by pausing or restricting the workflow.
2. Select the last known-good Pages deployment and roll it back using the Cloudflare dashboard.
3. Verify routes, response headers, service worker cache and browser behavior.
4. Record the deployed commit SHA, incident reason and recovery result.
5. Fix the issue on a feature branch and repeat CI and review before redeploying.

## 8. Current limitations and go-live gate

The repository's current authentication is browser-local and demonstration-only. The app has no trusted identity provider, backend API, server-side RBAC or multi-user data isolation. Firestore access is deliberately denied. Do not collect real personal, confidential, credential or regulated data.

A static hosting launch is acceptable only as a clearly labelled educational demo. Before real learner accounts or records are introduced, implement managed authentication, server-enforced authorization, database row-level security, audit logging, privacy/retention/deletion processes, tested backups and incident response.

## Official references

- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Cloudflare Pages deployment](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- [Cloudflare API token permissions](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
- [GitHub Actions environments](https://docs.github.com/en/actions/deployment/targeting-different-environments/using-environments-for-deployment)
- [GitHub Pages limitations](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
