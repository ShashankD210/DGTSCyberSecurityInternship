# Production backend foundation

This directory contains a Cloudflare Worker API and Supabase PostgreSQL migration baseline. It is intentionally not connected to the existing browser demo.

## Components

- `worker/`: token-verifying API that accepts Supabase Auth JWTs signed with asymmetric RS256 or ES256 keys, validates issuer/audience/expiry, enforces an origin allowlist, limits request size, and forwards the original user JWT to Supabase PostgREST so PostgreSQL RLS remains the data authorization boundary.
- `worker/scripts/validate-config.js`: local and deployment-time staging configuration preflight.
- `worker/scripts/staging-smoke.js`: post-deployment HTTPS health and anonymous-access smoke checks.
- `worker/scripts/staging-api-acceptance.js`: two-account authenticated profile/progress and cross-learner isolation checks with restoration of pre-existing test data.
- `database/scripts/staging-migration-preflight.sql` and `verify-staging-schema.sql`: clean-target guard and read-only post-migration schema/RLS/grant verification.
- `.github/workflows/worker-staging.yml`: manually invoked, `main`-only Worker staging deployment gated by the GitHub `staging` environment, followed by anonymous and authenticated acceptance checks.
- `.github/workflows/staging-database-migration.yml`: separately confirmed staging-only baseline migration and verification workflow.
- `worker/scripts/validate-config.js`: checks HTTPS provider URLs, exact CORS origins, required settings and rejects service-role credentials in the anon-key field without printing secret values.
- `database/migrations/`: learner profile, trusted role, mentor assignment, owner-scoped progress and trigger-generated audit event tables/policies.
- `../docs/PRODUCTION_BACKEND_IMPLEMENTATION.md`: setup, release and test runbook.

The Worker does not contain a service-role key and never trusts a user ID or role from a request body. Public signup creates the learner role only. Admin/mentor roles are provisioned outside public client flows.

## Local checks

```sh
cd backend/worker
npm test
npm run check
cp .dev.vars.example .dev.vars
# Edit .dev.vars with values from a dedicated staging project.
npm run preflight
```

The preflight reports missing/invalid variable names and validation errors only; it never prints configured key values. The actual `.dev.vars` file is ignored. Never commit credentials.

## Staging deployment automation

The staging deployment and database migration workflows are intentionally manual and run only from `main`. The Worker declares an `API_RATE_LIMITER` binding in both environments, with separate namespaces and an initial limit of 60 calls per learner per 60-second window. Cloudflare documents these simple limits as approximate and scoped per Cloudflare location; do not treat them as a strict global quota or a substitute for abuse monitoring. Before invoking it, create a GitHub Actions environment named `staging`, restrict deployments to `main`, and configure the variables/secrets documented in `docs/PRODUCTION_BACKEND_IMPLEMENTATION.md`. The workflow deploys only the separate `cyber-internship-api-staging` Worker and runs health plus anonymous-denial checks. It does not apply database migrations, create Supabase projects, enable frontend authentication, or touch production resources.

## Not yet enabled

No Supabase project, production API route, Cloudflare Worker deployment, identity-provider configuration, MFA policy, or production database migration has been created/applied by this repository change. The existing frontend login, Firebase stub and cloud sync remain in demo-only/disabled mode.
