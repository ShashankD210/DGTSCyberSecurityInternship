# Production backend foundation

This directory contains a Cloudflare Worker API and Supabase PostgreSQL migration baseline. It is intentionally not connected to the existing browser demo.

## Components

- `worker/`: token-verifying API that accepts Supabase Auth JWTs signed with asymmetric RS256 or ES256 keys, validates issuer/audience/expiry, enforces an origin allowlist, limits request size, and forwards the original user JWT to Supabase PostgREST so PostgreSQL RLS remains the data authorization boundary.
- `database/migrations/`: learner profile, trusted role, mentor assignment, owner-scoped progress and trigger-generated audit event tables/policies.
- `../docs/PRODUCTION_BACKEND_IMPLEMENTATION.md`: setup, release and test runbook.

The Worker does not contain a service-role key and never trusts a user ID or role from a request body. Public signup creates the learner role only. Admin/mentor roles are provisioned outside public client flows.

## Local checks

```sh
cd backend/worker
npm test
npm run check
```

Copy `.dev.vars.example` to `.dev.vars` only for local development and fill it with a staging project's values. The actual `.dev.vars` file is ignored. Never commit credentials.

## Not yet enabled

No Supabase project, production API route, Cloudflare Worker deployment, identity-provider configuration, MFA policy, or production database migration has been created/applied by this repository change. The existing frontend login, Firebase stub and cloud sync remain in demo-only/disabled mode.
