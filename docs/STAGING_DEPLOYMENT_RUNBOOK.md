# Cloudflare Pages staging deployment runbook

## Purpose and release boundary

This workflow deploys the static learning application to an existing, isolated Cloudflare Pages staging project. It is manual-only. A push to `main` does not deploy staging or production. The workflow does not create Cloudflare projects, configure DNS, provision databases, or alter production resources.

Workflow: [Deploy Cloudflare Pages staging](../.github/workflows/pages-staging.yml)

## Required GitHub environment configuration

Create a GitHub Actions environment named `staging`. Configure deployment branch restrictions to `main` and add required reviewers where available.

Add these **environment secrets**:

| Secret | Purpose |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Least-privilege token that can deploy to the staging Pages project |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account identifier used for the Pages API |

Add these **environment variables**:

| Variable | Purpose |
|---|---|
| `STAGING_PAGES_PROJECT_NAME` | Name of the already-provisioned staging Pages project |
| `STAGING_PAGES_URL` | Full HTTPS URL for the staging branch deployment used by smoke tests |

Do not reuse production credentials. Never place secret values in source control, workflow inputs, logs, issues or pull requests.

## Workflow behavior

1. Dispatch the workflow from `main`.
2. Set `approve_staging_deploy` to `true`. The default is `false`; without explicit approval the deploy job is skipped.
3. The job runs in the GitHub `staging` environment.
4. It installs the locked frontend dependencies, installs Playwright Chromium, runs the frontend regression suites and builds the Pages artifact.
5. It verifies that staging secrets and variables exist and that the named Cloudflare Pages project already exists. A missing project causes a fail-closed exit; no resource is created.
6. It deploys the artifact to the `staging` branch using Wrangler `4.171.0`.
7. It checks the configured staging URL for required routes and security headers. The smoke test requires a dedicated non-production `*.pages.dev` hostname and rejects the canonical production hostname, custom domains and URL paths/credentials.

The workflow does not run as part of ordinary pushes. No staging deployment has been executed by this change.

## Pre-deployment owner checklist

- [ ] Cloudflare staging Pages project exists and is separate from production.
- [ ] Staging project is configured with the intended preview branch and domain.
- [ ] GitHub `staging` environment exists and is restricted to `main`.
- [ ] Required environment reviewers are configured.
- [ ] Staging-only token and account ID are stored as environment secrets.
- [ ] Project name and full HTTPS staging URL are set as environment variables.
- [ ] Token scope is limited to the staging Pages project/account operations required by this workflow.
- [ ] The workflow file and current `main` commit have been reviewed.
- [ ] Explicit owner approval is recorded before dispatching with the approval input set to true.

## Post-deployment acceptance

- [ ] Workflow reports the exact deployed commit SHA.
- [ ] Root route redirects to `/landing.html`.
- [ ] Landing, login, app and session UI routes return successful responses.
- [ ] CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and COOP headers are present.
- [ ] Browser, accessibility, API and database acceptance tests are completed separately as applicable.
- [ ] No production resources or production data were touched.
- [ ] Rollback/redeployment to the previous known-good staging artifact is understood.

A successful Pages smoke test verifies only the static site routes and headers. It does not prove that Supabase, the Worker API, managed authentication, RLS, privacy operations or production readiness are complete.
