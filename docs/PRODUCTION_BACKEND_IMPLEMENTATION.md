# Production backend implementation and activation runbook

**Status:** Repository implementation scaffolded; external services are not provisioned or activated.  
**Security rule:** Do not enable shared learner data until staging acceptance tests and privacy approval pass.

## Architecture

```text
Browser -- Supabase Auth (OIDC/session) --> Supabase
   |                                           |
   | Bearer access token                       | signed JWT / JWKS
   v                                           |
Cloudflare Worker API ------------------------+
   |
   | verified user JWT + publishable/anon key
   v
Supabase PostgREST --> PostgreSQL RLS --> learner data
                              |
                              +--> trigger-generated audit events
```

The Worker validates the token's asymmetric signature, exact issuer, authenticated audience, expiry, not-before time and UUID subject. It rejects unsupported algorithms and unknown signing keys. It never trusts identity or role fields supplied by a browser. It forwards the same user token to PostgREST; database RLS is the final ownership boundary. Do not add a service-role key to the Worker for ordinary learner operations.

## API contract

Base path: `/v1`

| Method | Route | Purpose | Authorization |
|---|---|---|---|
| GET | `/healthz` | Non-sensitive liveness response | Public |
| GET | `/v1/profile` | Minimal current-user profile | Valid Supabase JWT; RLS |
| GET | `/v1/progress` | Current user's progress | Valid Supabase JWT; RLS |
| PUT | `/v1/progress` | Upsert current user's progress | Valid Supabase JWT; RLS |
| DELETE | `/v1/progress` | Delete current user's progress | Valid Supabase JWT; RLS |

Progress writes accept only `{"progress": {...}}`; the API derives `user_id` from the verified token. Payloads are limited to 64 KiB. Responses are non-cacheable. CORS allows only exact origins listed in `ALLOWED_ORIGINS`. The required `API_RATE_LIMITER` binding applies a per-user rate limit after JWT verification. Production and staging use separate namespace IDs. Cloudflare's simple rate limits are approximate and location-scoped; use Durable Objects or an external centralized limiter if strict global quotas are required.

## Static website deployment

The Pages workflow builds and validates the static site on every reviewed `main` update. To enable live deployment, create a GitHub Actions environment named `production`, restrict it to `main`, and add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as environment secrets. The token needs permission to manage Cloudflare Pages projects and deployments. The workflow checks for the `dgts-cyber-internship` Pages project, creates it on first deployment if absent, deploys the reviewed `main` artifact, and verifies the public routes and security headers. Until these credentials are configured, CI builds and validates the artifact but explicitly skips live deployment.

## Staging setup

1. Create a dedicated Supabase staging project and a Cloudflare Worker staging environment. The repository now defines the isolated Worker name `cyber-internship-api-staging` in `backend/worker/wrangler.toml`.
2. Create a GitHub Actions environment named `staging`; restrict deployments to `main` and require an approver where supported.
3. Add these environment variables to GitHub's `staging` environment:
   - `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account identifier.
   - `STAGING_SUPABASE_URL`: staging project origin only, e.g. `https://project-ref.supabase.co`.
   - `STAGING_SUPABASE_ISSUER`: exact issuer, e.g. `https://project-ref.supabase.co/auth/v1`.
   - `STAGING_ALLOWED_ORIGINS`: comma-separated exact HTTPS origins permitted to call the API. Do not use wildcards.
   - `STAGING_API_URL`: deployed staging Worker HTTPS origin, without a path.
   - `STAGING_PROJECT_REF`: exact Supabase project reference used to validate that the database connection URL belongs to the staging project.
   - `STAGING_LEARNER_A_EMAIL` and `STAGING_LEARNER_B_EMAIL`: email addresses of two distinct, confirmed, dedicated staging-only learner test accounts.
4. Add these environment secrets to GitHub's `staging` environment:
   - `CLOUDFLARE_API_TOKEN`: scoped only to the required Worker deployment permissions.
   - `STAGING_SUPABASE_ANON_KEY`: the staging project's publishable/anon key only; never use a service-role key.
   - `STAGING_LEARNER_A_PASSWORD` and `STAGING_LEARNER_B_PASSWORD`: passwords for the two dedicated staging test accounts.
   - `STAGING_DATABASE_URL`: staging-only PostgreSQL connection URI with SSL enabled; use the project's direct connection or supported session pooler. Never configure a production connection here.
5. Apply the baseline only to a newly provisioned, dedicated staging database by running `.github/workflows/staging-database-migration.yml` manually from `main`, entering `APPLY_STAGING_BASELINE` and using the `STAGING_DATABASE_URL` secret. The workflow refuses to proceed if Supabase Auth is missing or baseline objects already exist, then applies the reviewed migration and verifies tables, RLS, policies, triggers and grants. This baseline is non-idempotent; do not rerun it on an existing or production database.
6. Configure the two dedicated confirmed learner test accounts, then run `.github/workflows/worker-staging.yml` manually from `main`. It validates configuration without printing values, uploads the staging anon key as a Worker secret, deploys only the staging environment, and runs health, anonymous-denial and authenticated two-learner API acceptance checks. The acceptance script restores each test account's prior progress after testing.

7. Configure Supabase Auth email verification, approved redirect URLs, email recovery, abuse controls/CAPTCHA and MFA for privileged staff.
8. Copy `backend/worker/.dev.vars.example` to `.dev.vars` for local tests; do not commit the populated file.
9. Run `npm run preflight` from `backend/worker`. It validates required settings, HTTPS provider URLs, exact CORS origins and rejects a service-role credential accidentally placed in the public-key setting. It prints no configured secret values. This is a configuration sanity check, not proof that the provider credentials work.
10. Run the API tests, database RLS tests and manual acceptance tests below. CI runs the full 32-assertion pgTAP matrix on disposable PostgreSQL; staging automation additionally verifies the live schema and exercises authenticated API ownership with the two staging-only test accounts.
11. Review logs for accidental data exposure; keep request logs free of tokens, passwords and progress payloads.

These workflows do not create external accounts or secrets. Never add the Supabase key, Cloudflare token, database URL/password, test-account passwords or bearer tokens to repository variables, source files, workflow logs, PR comments, or chat. Use only dedicated, non-production staging test accounts; do not reuse personal or learner accounts.

## Database authorization model

- Every new Auth user receives only the `learner` role via a database trigger.
- Users may read/update their own profile and read/write/delete only their own progress.
- Mentors may read only progress for learners assigned through the trusted `mentor_assignments` table.
- Administrators may read progress, roles and audit events. The baseline does not expose admin mutations through the API.
- No authenticated client policy grants writes to `user_roles`, `mentor_assignments` or `audit_events`.
- Progress create/update/delete operations produce audit metadata via a database trigger. Progress content is never copied into the audit log.
- Auth user deletion cascades to profile, role, assignment and progress records. Audit actor references are nulled to preserve event metadata.

Provision admin/mentor roles and mentor assignments using a controlled operator process in the Supabase SQL editor or a trusted administrative backend, with MFA and independent approval. Do not grant roles based on user-editable Auth metadata.

## Required acceptance tests before enabling the UI

- Anonymous API requests return 401.
- Invalid signature, unsupported algorithm, unknown key ID, wrong issuer/audience, expired or not-yet-valid token is rejected.
- Learner A cannot read, update or delete learner B's progress using direct REST calls or the Worker API.
- A learner cannot grant a role, create mentor assignments or write/delete audit events.
- Mentor A can read only assigned learners; an unassigned learner remains inaccessible.
- Learners cannot call privileged/admin operations; admin MFA must satisfy AAL2 before any privileged UI/API is introduced.
- Malformed JSON, unexpected fields, oversized payloads, unsupported methods and unapproved CORS origins are rejected.
- A profile/progress request never returns another user's email, role, token or progress.
- Audit events contain actor/action/target/time only, never progress content or secrets.
- Account export and deletion are tested; Auth deletion cascades through owned data.
- Backup and restore are performed in staging; recovery targets are measured rather than assumed.

## Privacy and data lifecycle

Before collecting real learner records, publish a privacy notice and document the purpose, lawful basis, data categories, vendors/subprocessors, hosting region, retention, export, correction, deletion and grievance/contact process. Collect only fields required for the learning service. Treat journals, reflections and capstone drafts as confidential; do not sync them by default. Define backup expiry and test deletion propagation to backups. Complete an India DPDPA applicability review with qualified counsel; this technical baseline is not a compliance certification.

## Production activation gate

Production activation requires all of the following:

- Account owner provisions production Supabase and Cloudflare resources and reviews billing/quota implications.
- Database migration is tested and applied using a reviewed release procedure.
- Supabase Auth providers, redirects, email verification, recovery, anti-abuse and staff MFA are configured.
- Production API route and exact allowed frontend origins are configured.
- Staging RLS/API tests pass, including cross-user and role-escalation denial.
- Privacy notice, retention/deletion and incident processes are approved.
- GitHub production environment secrets and deployment reviewers are configured.
- Rollback, backup and restore are tested.
- Frontend auth integration and progress sync are separately enabled only after explicit product/privacy approval.

Until the activation gate is satisfied, the static app remains local-only and Firebase cloud sync stays disabled.
