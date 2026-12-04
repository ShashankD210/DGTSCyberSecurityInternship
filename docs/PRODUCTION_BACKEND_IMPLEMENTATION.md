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

Progress writes accept only `{"progress": {...}}`; the API derives `user_id` from the verified token. Payloads are limited to 64 KiB. Responses are non-cacheable. CORS allows only exact origins listed in `ALLOWED_ORIGINS`. If configured, the `API_RATE_LIMITER` binding applies a per-user rate limit.

## Staging setup

1. Create a dedicated Supabase staging project and a Cloudflare Worker staging environment. The repository now defines the isolated Worker name `cyber-internship-api-staging` in `backend/worker/wrangler.toml`.
2. Create a GitHub Actions environment named `staging`; restrict deployments to `main` and require an approver where supported.
3. Add these environment variables to GitHub's `staging` environment:
   - `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account identifier.
   - `STAGING_SUPABASE_URL`: staging project origin only, e.g. `https://project-ref.supabase.co`.
   - `STAGING_SUPABASE_ISSUER`: exact issuer, e.g. `https://project-ref.supabase.co/auth/v1`.
   - `STAGING_ALLOWED_ORIGINS`: comma-separated exact HTTPS origins permitted to call the API. Do not use wildcards.
   - `STAGING_API_URL`: deployed staging Worker HTTPS origin, without a path.
4. Add these environment secrets to GitHub's `staging` environment:
   - `CLOUDFLARE_API_TOKEN`: scoped only to the required Worker deployment permissions.
   - `STAGING_SUPABASE_ANON_KEY`: the staging project's publishable/anon key only; never use a service-role key.
5. The manual workflow `.github/workflows/worker-staging.yml` can then be run from `main`. It validates configuration without printing values, uploads the Supabase key as a Worker secret, deploys only the staging environment, and verifies `/healthz` plus anonymous `/v1/profile` denial. It does not deploy production or apply database migrations.
6. Apply the reviewed SQL migration from `backend/database/migrations/` to staging using the account owner's approved database access process. Verify the migration version and run the full pgTAP authorization matrix against that actual staging project before any frontend integration.

7. Configure Supabase Auth email verification, approved redirect URLs, email recovery, abuse controls/CAPTCHA and MFA for privileged staff.
8. Copy `backend/worker/.dev.vars.example` to `.dev.vars` for local tests; do not commit the populated file.
9. Run `npm run preflight` from `backend/worker`. It validates required settings, HTTPS provider URLs, exact CORS origins and rejects a service-role credential accidentally placed in the public-key setting. It prints no configured secret values. This is a configuration sanity check, not proof that the provider credentials work.
10. Run the API tests, database RLS tests and manual acceptance tests below.
11. Review logs for accidental data exposure; keep request logs free of tokens, passwords and progress payloads.

The workflow does not create external accounts or secrets. Never add the Supabase key, Cloudflare token, or database password to repository variables, source files, workflow logs, PR comments, or chat.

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
