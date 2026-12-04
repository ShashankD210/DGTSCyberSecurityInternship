# Hosting and platform decision

**Decision date:** 4 December 2026  
**Application:** Cyber Internship Companion  
**Decision:** Cloudflare Pages (static site) + GitHub (source/CI) for the current release. Add Supabase Auth/Postgres only when multi-device accounts are genuinely required.

## Executive recommendation

Use **Cloudflare Pages Free** as the primary zero-cost static host for this repository. Connect the existing private GitHub repository through Cloudflare's Git integration, set the production branch to `main`, and use branch/PR preview deployments for review. Keep GitHub Pages as a temporary fallback until the Cloudflare deployment is configured and verified.

Why Cloudflare Pages is the best fit for this project:
- It supports private GitHub repositories and automatic branch deployments/previews.
- Static asset requests are free and unlimited on Pages; the Free plan currently allows up to 500 builds per month and one concurrent build.
- It supports custom response headers through the `_headers` file.
- It avoids publishing this private repository just to use a free static host.
- It provides a low-friction path to Cloudflare Workers for a future API.

**Important:** Cloudflare's current guidance recommends Workers + Workers Static Assets for new full-stack applications. Pages remains a practical fit for this existing static-only app. If the project is rebuilt as a full-stack application, use Workers Static Assets + Workers rather than adding Pages Functions to a new design.

## Free-tier comparison

| Platform | Fit for this repository | Important free-tier caveat | Recommendation |
|---|---|---|---|
| Cloudflare Pages | Static app, private GitHub integration, previews, headers | 500 builds/month; one concurrent build; Pages Functions consume Workers quota | **First choice** |
| GitHub Pages | Very simple static site | GitHub Free Pages is for public repositories; soft 100 GB/month bandwidth and 1 GB published-site limits; not intended for SaaS or sensitive transactions | Keep as fallback only |
| Netlify | Static site, previews, headers | Free plan quotas and feature limits can change; monitor build/bandwidth usage | Good alternative |
| Vercel | Frontend previews and framework hosting | Hobby plan is intended for personal/non-commercial use; verify eligibility and current quotas | Not first choice |
| Supabase | Future authentication + PostgreSQL | Free projects may pause after one week of inactivity; 500 MB DB, 50,000 MAU and 5 GB egress shown on current pricing; no automatic backups on Free | Add only when cloud accounts are required |
| Firebase | Authentication and document database | Separate product quotas and rules; current project intentionally disables Firestore sync until UID ownership and rules are implemented | Not enabled now |

Free tiers are subject to provider policy, quotas, eligibility, and change. They are not uptime or backup guarantees. A custom domain name is normally a separate recurring cost; use the provider's free subdomain if the budget must remain exactly zero.

## Target hosting stack

### Phase 1 — zero-cost static release
- **Hosting/CDN:** Cloudflare Pages Free.
- **Source control:** Existing private GitHub repository.
- **CI:** GitHub Actions for syntax, HTML, Playwright and security checks.
- **Preview:** Cloudflare branch/PR preview deployments.
- **Content:** Static files and JSON in the repository.
- **Learner progress:** Browser-local storage with export/import backup.
- **Identity:** No production account system in this phase. The current browser-local login is demo-only.

### Phase 2 — only if multi-device identity is required
- **Authentication + data:** Supabase Auth + PostgreSQL with Row Level Security (RLS).
- **Privileged operations:** Cloudflare Worker API or Supabase Edge Functions; never expose service-role credentials to the browser.
- **Bot protection:** Cloudflare Turnstile with server-side token validation for public signup/contact endpoints.
- **Uploads:** Add Cloudflare R2 only if users need file uploads; private buckets and short-lived signed URLs.
- **Secrets:** Provider secret stores / GitHub Actions secrets; never commit secrets.

Do not introduce a database, API, or authentication provider merely to host a static learning resource. Keep the current app offline-first until there is a defined business requirement for cross-device accounts.

## Deployment configuration for current app

Cloudflare Pages project settings:
- Repository: `ShashankD210/DGTSCyberSecurityInternship`
- Production branch: `main` (do not choose the feature branch)
- Root directory: `current-v1.1.0/cyber-internship-app`
- Build command: leave blank for static source publishing, or use the existing verified hosted build only if the output directory is deliberately changed.
- Build output directory: `.` for the app root, if deploying the app source directly.
- Preview branches: enable for feature branches / pull requests.
- Production deployment: protected by PR review and passing CI.

The existing hosted artifact is under `current-v1.1.0/hosted`; do not set it as the output directory unless it is confirmed to contain every page and asset required by the intended user journey. Prefer publishing the app root so `landing.html`, `login.html`, assets, content and PWA files remain together.

## Cutover checklist

1. Create a Cloudflare account and connect the private GitHub repository.
2. Create the Pages project with the settings above; keep production branch as `main`.
3. Confirm preview deployments work from the feature branch.
4. Verify the landing page, login page, application, service worker and offline mode.
5. Verify response headers on the deployed origin, including CSP, HSTS, nosniff and Referrer-Policy.
6. Verify 404 routing, canonical URLs, PWA manifest and cache invalidation.
7. Review the deployment and security checklist; only then change the public website link.
8. Keep GitHub Pages available until Cloudflare has passed acceptance checks.

No Cloudflare account, API token, or DNS credentials were supplied in this task. Therefore the repository documentation is prepared, but the Cloudflare project has **not** been created or deployed by this change.

## Official references

- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/)
- [Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- [Cloudflare Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/)
- [GitHub Pages limits and policy](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [Supabase pricing](https://supabase.com/pricing)
- [Cloudflare Turnstile plans](https://developers.cloudflare.com/turnstile/plans/)
