# Staging environment configuration and deployment runbook

## Purpose and release boundary

This runbook describes the isolated staging environment for the frontend on Cloudflare Pages and the backend API on Cloudflare Workers with Supabase. Staging workflows run automatically on pushes to `main` and also support manually approved retries through `workflow_dispatch`. Both use the GitHub Actions environment named `staging`. A push to `main` deploys staging only; it never deploys production.

These workflows do not create Cloudflare projects, configure DNS, provision Supabase projects, run database migrations, or alter production resources. Production credentials and data must remain separate.

## GitHub environment setup

Open [Repository environments](https://github.com/ShashankD210/DGTSCyberSecurityInternship/settings/environments) and create or update an environment named `staging`.

Recommended environment controls:

- Restrict deployment branches to `main`.
- For fully automatic staging, do not require manual reviewers on `staging`; branch-restrict it to `main`. Add reviewers only if you intentionally want a human approval gate before every staging deployment. Keep required reviewers on `production`.
- Do not allow production secrets to be inherited or reused by staging.
- Review environment access whenever a maintainer or deployment credential changes.

## Shared Cloudflare configuration

Configure the following in the `staging` environment.

### Environment secret

| Name | Used by | Purpose |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Pages and Worker workflows | Least-privilege token for the existing staging Pages project and staging Worker deployment |

### Environment variable

| Name | Used by | Purpose |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Pages and Worker workflows | Cloudflare account identifier; it is an identifier, not an authentication secret |

The Pages and Worker workflows now both read `CLOUDFLARE_ACCOUNT_ID` from `vars.CLOUDFLARE_ACCOUNT_ID`. Do not create a second secret with the same name. Keep the API token in `secrets.CLOUDFLARE_API_TOKEN`.

## Cloudflare Pages staging configuration

Add these environment variables:

| Name | Purpose |
|---|---|
| `STAGING_PAGES_PROJECT_NAME` | Name of the already-provisioned, isolated staging Pages project |
| `STAGING_PAGES_URL` | Dedicated HTTPS `*.pages.dev` origin used by the staging smoke test |

The project must already exist. The workflow validates the staging origin before making a Cloudflare API request and refuses to create a missing project. The configured URL must not be the production hostname, a custom domain, or a URL containing a path, query, fragment, credentials, or port.

### Pages deployment

Workflow: [Deploy Cloudflare Pages staging](../.github/workflows/pages-staging.yml)

1. Merge the reviewed change into `main`; the workflow starts automatically for that exact commit SHA.
2. For a manual retry, dispatch the workflow from `main` and set `approve_staging_deploy` to `true`; its default is `false`.
3. The workflow checks out the triggering commit SHA, installs locked dependencies, runs frontend regression tests, builds the static artifact, validates the four required environment settings, verifies the existing Pages project, deploys to the `staging` branch, and checks routes and security headers.
4. Confirm the GitHub deployment environment URL, run summary, staging URL, and exact commit SHA.

## Cloudflare Worker and Supabase staging configuration

Add these environment variables:

| Name | Purpose |
|---|---|
| `STAGING_SUPABASE_URL` | URL of the dedicated staging Supabase project |
| `STAGING_SUPABASE_ISSUER` | Expected JWT issuer for staging authentication |
| `STAGING_ALLOWED_ORIGINS` | Explicit allowlist of staging frontend origins |
| `STAGING_API_URL` | Dedicated staging Worker API URL |
| `STAGING_LEARNER_A_EMAIL` | Dedicated test account A email |
| `STAGING_LEARNER_B_EMAIL` | Dedicated test account B email |

Add these environment secrets:

| Name | Purpose |
|---|---|
| `STAGING_SUPABASE_ANON_KEY` | Staging-only Supabase publishable/anon key required by the Worker |
| `STAGING_LEARNER_A_PASSWORD` | Password for dedicated test account A |
| `STAGING_LEARNER_B_PASSWORD` | Password for dedicated test account B |

The Worker workflow also uses the shared `CLOUDFLARE_API_TOKEN` secret and `CLOUDFLARE_ACCOUNT_ID` variable. Test accounts must contain synthetic data only, be separate from real learner accounts, and be limited to staging. Do not put service-role keys, database passwords, JWT signing secrets, or production credentials in browser code or Git.

### Worker deployment

Workflow: [Worker staging deployment](../.github/workflows/worker-staging.yml)

1. Merge the reviewed change into `main`; the Worker workflow starts automatically for that exact commit SHA.
2. For a manual retry, dispatch the Worker workflow from `main` and set `approve_staging_worker_deploy` to `true`.
3. Confirm the Worker and Supabase staging settings above are complete and refer to isolated staging resources.
4. Review backend checks, staging-target preflight, health probes, anonymous-access denial, authenticated learner-isolation tests, and the redacted acceptance evidence artifact.
5. Confirm the evidence identifies the intended commit and staging API origin. Also verify the Pages workflow for the same commit completed successfully.

The Worker workflow writes the staging Supabase anon key as a Worker secret for the staging environment. It does not perform a database migration.

## Pre-deployment owner checklist

- [ ] GitHub `staging` environment exists and is restricted to `main`.
- [ ] Required reviewers are configured where supported.
- [ ] `CLOUDFLARE_API_TOKEN` is a least-privilege environment secret.
- [ ] `CLOUDFLARE_ACCOUNT_ID` is an environment variable shared by Pages and Worker.
- [ ] The staging Pages project exists and is separate from production.
- [ ] `STAGING_PAGES_PROJECT_NAME` and `STAGING_PAGES_URL` identify that staging project.
- [ ] A dedicated staging Supabase project exists; its URL and issuer are configured.
- [ ] The staging API URL and exact allowed frontend origins are configured.
- [ ] The two test accounts are dedicated staging identities with synthetic data.
- [ ] All staging credentials are distinct from production credentials.
- [ ] Workflow changes and the target `main` commit have been reviewed.
- [ ] The reviewed change is merged to `main`; staging deployments then start automatically.
- [ ] Manual retries are explicitly approved through the workflow dispatch input.
- [ ] The `Staging release acceptance` workflow succeeds for the same commit SHA.

## GitHub repository governance recommendations

Configure a ruleset or branch protection rule for `main` in repository settings before relying on automatic staging deployment:

- Require pull requests for routine changes.
- Require the repository's CI and security checks before merge, using the exact check names reported by Actions.
- Require at least one approval where practical; dismiss stale approvals after new commits.
- Require conversation resolution.
- Block force pushes and branch deletion.
- Restrict direct pushes to a small, documented emergency-maintainer group.
- Require CODEOWNERS review for `.github/workflows/**`, `backend/**`, and security-sensitive deployment configuration.
- Keep production deployment approvals separate from staging approvals.

These are repository settings, not workflow-file settings. Verify the effective ruleset after saving; this runbook does not claim that branch protection is already enabled.

## Post-deployment acceptance

### Pages

- [ ] Workflow reports the exact deployed commit SHA and staging URL.
- [ ] Root route redirects to `/landing.html`.
- [ ] Landing, login, app and session UI routes return successful responses.
- [ ] CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and COOP headers are present.

### Worker and data

- [ ] Worker health endpoint responds successfully.
- [ ] Unauthenticated profile/progress access is denied.
- [ ] Learner A cannot read or modify learner B data, and vice versa.
- [ ] Progress lifecycle and row-level security acceptance tests pass.
- [ ] Redacted machine-readable acceptance evidence is retained.
- [ ] No production resources, production credentials, or real learner records were used.

A successful Pages smoke test verifies only the static site routes and headers. It does not prove that Supabase, the Worker API, managed authentication, RLS, privacy operations, backups, monitoring or production readiness are complete.

## Rollback

If staging acceptance fails, stop further rollout, preserve the failed run and redacted evidence, and redeploy the last known-good staging commit through the corresponding manually approved workflow. A failed deployment does not trigger production. Do not roll back or modify production as part of a staging recovery.


## Automated deployment behavior and operational notes

- Both staging workflows listen for pushes to `main`; the workflow job condition limits deployment to `main` and the `staging` GitHub environment.
- Both workflows retain `workflow_dispatch` for an explicitly approved manual retry. The approval input defaults to `false` and is required for manual dispatch.
- Each workflow checks out `${{ github.sha }}` rather than a moving `main` ref, so the deployed source corresponds to the triggering commit.
- Pages and Worker deployments have separate concurrency groups. Each workflow queues rather than cancelling an in-progress deployment of its own target.
- `.github/workflows/staging-acceptance.yml` runs after a successful Worker staging run, waits for both Pages and Worker workflows for the same commit SHA, and then rechecks Pages routes/security headers plus Worker health/anonymous denial. Its success is the combined staging acceptance signal.
- Each workflow writes a failure summary to the Actions run summary when a deployment step fails. Investigate the failed job and verify the target before retrying.
- Pages and Worker are separate workflows and can execute concurrently. Treat staging as accepted only when the combined `Staging release acceptance` workflow succeeds for the same commit SHA.
- GitHub Actions does not send external Slack/email notifications from these workflows yet. Configure repository Actions notifications or add a separately authorized notification integration if operational alerting is required.
- GitHub environment variables/secrets, environment reviewer rules, and repository rulesets must be configured in GitHub settings; workflow files cannot create those account-level settings.
