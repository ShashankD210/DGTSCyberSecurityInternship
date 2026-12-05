# Cloudflare Worker and Supabase staging runbook

## Scope and release boundary

This workflow deploys the API Worker to the isolated `staging` environment only. It is manual-only, restricted to `main`, and requires the `approve_staging_worker_deploy=true` input. Ordinary pushes do not deploy the Worker. The workflow does not create Cloudflare or Supabase resources and does not apply database migrations.

Workflow: [Worker staging deployment](../.github/workflows/worker-staging.yml)

The staging API URL is deliberately restricted to the dedicated `cyber-internship-api-staging.<account-subdomain>.workers.dev` hostname. The workflow and both smoke/acceptance scripts reject production Worker hostnames and arbitrary HTTPS hosts before making requests. A future custom staging domain must be added through a reviewed explicit allowlist change; do not weaken this check to accept arbitrary origins.

The staging database baseline is applied separately through [the staging database migration workflow](../.github/workflows/staging-database-migration.yml), which requires the exact confirmation string `APPLY_STAGING_BASELINE`. Review the migration and target project before authorizing it.

## Required GitHub Actions environment

Create or verify the GitHub Actions environment named `staging`. Restrict it to the `main` branch and configure required reviewers where available.

### Environment variables

| Variable | Purpose |
|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account that owns the pre-provisioned staging Worker |
| `STAGING_SUPABASE_URL` | HTTPS origin of the staging Supabase project |
| `STAGING_SUPABASE_ISSUER` | Exact staging Auth issuer, normally the staging project's `/auth/v1` endpoint |
| `STAGING_ALLOWED_ORIGINS` | Comma-separated exact HTTPS origins permitted to call the staging API |
| `STAGING_API_URL` | HTTPS origin of the dedicated `cyber-internship-api-staging.<account-subdomain>.workers.dev` Worker |
| `STAGING_LEARNER_A_EMAIL` | Dedicated staging-only test learner A |
| `STAGING_LEARNER_B_EMAIL` | Dedicated staging-only test learner B |

### Environment secrets

| Secret | Purpose |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Least-privilege token to update the staging Worker and its secrets |
| `STAGING_SUPABASE_ANON_KEY` | Staging Supabase publishable/anon key; never a service-role key |
| `STAGING_LEARNER_A_PASSWORD` | Password for dedicated staging-only test learner A |
| `STAGING_LEARNER_B_PASSWORD` | Password for dedicated staging-only test learner B |

Never reuse production credentials or learner accounts. Do not put secret values in repository files, workflow inputs, logs, issues or pull requests. Do not use real learner or personal data for acceptance testing.

## Workflow behavior

1. Dispatch from `main` and set `approve_staging_worker_deploy` to `true`. Its default is `false`; without explicit approval, the job is skipped.
2. The job enters the protected GitHub `staging` environment.
3. It runs Worker syntax checks, unit tests and migration-security checks.
4. It validates the staging Supabase origin, issuer, allowed origins and anon key, plus the Cloudflare credentials, API origin and two dedicated test accounts. Secret values are not printed.
5. It installs the pinned Wrangler CLI and uploads only the staging Supabase anon key to the staging Worker environment. Wrangler receives the Cloudflare API token and account ID in that step.
6. It deploys the isolated `cyber-internship-api-staging` Worker environment.
7. It checks the staging health endpoint and verifies anonymous profile requests are denied.
8. It signs in as two distinct staging-only learners and verifies profile binding, owner-scoped progress read/write/delete, cross-learner isolation and rejection of client-supplied learner identity.
9. The acceptance test snapshots and restores pre-existing progress for both test accounts. Use dedicated disposable staging accounts, not real users.

If any required variable, secret, project configuration or test account is missing, the workflow fails closed. It does not provision missing resources or fall back to production credentials.

## Owner preflight checklist

- [ ] A separate Supabase staging project exists; its project reference and issuer are confirmed.
- [ ] A separate Cloudflare staging Worker environment exists or is ready to be deployed within the already configured Cloudflare account.
- [ ] Staging Worker rate-limit binding is available under the staging namespace.
- [ ] The Supabase Auth JWT issuer and signing-key/JWKS configuration match the Worker settings.
- [ ] The staging database migration has been reviewed and applied using the separate migration workflow.
- [ ] RLS, grants, triggers and schema verification have passed against the staging project.
- [ ] Two distinct, confirmed, disposable staging learner accounts exist.
- [ ] The staging environment variables and secrets above are set and reviewed.
- [ ] The Cloudflare token is scoped to the required staging account/Worker operations and is not a production-wide token where narrower scoping is available.
- [ ] The staging environment has branch restrictions and reviewers configured.
- [ ] The current `main` commit and workflow diff have been reviewed.
- [ ] Explicit owner approval is given before dispatching the workflow.

## Acceptance evidence and limitations

A successful run demonstrates the specific health, authentication, profile, RLS-backed progress isolation and deletion checks executed by this workflow against the configured staging systems. It is not an independent penetration test, privacy audit, compliance certification, disaster-recovery test or production-readiness approval.

On successful authenticated acceptance, the workflow uploads a redacted JSON evidence artifact named `staging-api-acceptance-<commit>-<attempt>` with 30-day retention. It records the source commit/run, staging origins and individual check outcomes; it excludes credentials, bearer tokens, learner identifiers and progress content. The job summary presents the same evidence. If acceptance fails before completion, no passing evidence artifact is produced; inspect the failed job logs and do not treat a missing artifact as success.

Do not connect the browser application to this API or enable cloud sync until managed frontend authentication, exact API origin/CSP configuration, explicit learner consent, session lifecycle, privacy notices, retention/deletion procedures, backups and restore tests have separately passed acceptance.

No staging deployment or database migration is authorized by this documentation change.
