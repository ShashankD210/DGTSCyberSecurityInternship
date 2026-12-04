# Supabase database setup

1. Create a dedicated Supabase project for staging. Do not use production for initial migration tests.
2. Open the SQL editor or use the Supabase CLI migration workflow and apply migrations in order from `migrations/`.
3. Confirm the `on_auth_user_created` trigger creates a profile and learner role for a new test account.
4. Test RLS using two separate authenticated learner accounts, a mentor account with a trusted assignment, and an administrator account.
5. Verify anonymous users cannot read or write any table; learners cannot read another learner's progress; mentors can read only assigned learners; no client can grant roles or edit audit rows.
6. Provision mentor/admin roles and mentor assignments only through a trusted operator process. Do not add role assignment to public signup or expose service-role keys in a browser.
7. Configure Supabase Auth: approved redirect URLs, email verification, verified email recovery, provider abuse limits/CAPTCHA, and MFA/AAL2 for privileged staff.
8. Keep real learner data out of the app until privacy notice, purpose, retention, export/deletion and restore procedures have been approved.

The migration is a source artifact, not an executed database change. It does not create a Supabase project or configure Auth settings. Review the SQL against the target project's current schema and Supabase Postgres version before applying it.


## Automated RLS integration tests

The test file sets the pgTAP extension schema on its transaction-local search path, while all application objects in the migration remain explicitly schema-qualified. The pgTAP suite in `tests/0001_identity_progress_audit.test.sql` exercises the real PostgreSQL row-security policies under `anon` and `authenticated` roles. It covers learner-to-learner isolation, profile ownership, assigned and unassigned mentors, AAL2 administrator access, client role/assignment/audit write denial, and audit metadata on progress deletion.

The backend GitHub Actions workflow runs the suite against a disposable PostgreSQL 15 service. The CI-only `tests/bootstrap.sql` file supplies a minimal `auth.users`, `auth.uid()` and `auth.jwt()` surface so the repository migration can be tested without external credentials. It is a test harness, not a replacement for Supabase Auth.

To reproduce locally, use a disposable PostgreSQL 15 database with pgTAP installed, then run:

```sh
psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f tests/bootstrap.sql
psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/0001_identity_progress_audit.sql
psql "$TEST_DATABASE_URL" -X -q -v ON_ERROR_STOP=1 -At -f tests/0001_identity_progress_audit.test.sql
```

Do not run the bootstrap against a real Supabase project: it creates a minimal test-only Auth schema. For a staging project, enable pgTAP, apply the migration through the approved staging workflow, and execute the pgTAP test file with a privileged database connection after reviewing its fixture IDs and cleanup behavior. The test runs in a transaction and rolls back its fixtures.

A passing local PostgreSQL suite is meaningful RLS integration evidence, but staging still needs an independent run against the actual Supabase Postgres/Auth version and its configured roles.


## Staging migration automation

The manual workflow `.github/workflows/staging-database-migration.yml` is restricted to `main` and the GitHub Actions `staging` environment. It requires the exact confirmation text `APPLY_STAGING_BASELINE` and the `STAGING_DATABASE_URL` environment secret. Before applying the baseline, it verifies Supabase Auth objects and refuses to proceed if any baseline object already exists; the migration is intentionally non-idempotent and must not be blindly re-run. After application, a read-only verifier checks required tables, enabled RLS, policy and trigger presence, security functions, and client grants.

Configure `STAGING_DATABASE_URL` only after confirming it points to the dedicated staging project's direct or supported session-pooler connection. Never point this workflow at production. The workflow does not provision a project or configure Auth.

The separate Worker staging deployment workflow uses two dedicated, confirmed staging learner accounts (environment variables `STAGING_LEARNER_A_EMAIL`, `STAGING_LEARNER_B_EMAIL`; environment secrets `STAGING_LEARNER_A_PASSWORD`, `STAGING_LEARNER_B_PASSWORD`) to test authenticated profile and progress operations. The acceptance script verifies that each API profile ID matches the corresponding Supabase Auth user ID, snapshots both test accounts' existing progress, exercises owner-scoped read/write/delete and cross-learner isolation, rejects client-supplied identity fields, and restores the original progress in cleanup. It confirms deleted progress is no longer readable. Use accounts reserved exclusively for staging validation. Credentials and bearer tokens are never printed.

These workflows are manual and remain unavailable until the account owner configures the `staging` GitHub environment and provisions the isolated Supabase/Cloudflare resources. Successful CI against disposable PostgreSQL does not constitute evidence that an external staging project was migrated or deployed.


The authenticated acceptance step also writes a redacted evidence report to the GitHub Actions job summary after all checks and cleanup succeed. It records UTC completion time, the staging service origins, and named check outcomes. It intentionally excludes learner identifiers, email addresses, credentials, bearer tokens, progress payloads, and raw API responses. A successful report is evidence from that specific workflow run only; it does not replace the Supabase database RLS matrix or privacy/release approval.


The post-apply verifier is intentionally stricter than a presence-only check. It validates each required policy's table, command and authenticated role; checks that triggers are attached to the expected relation and call the expected function; verifies the exact application-role enum; checks that security-definer routines pin an empty `search_path`; and checks anonymous, authenticated and function execution grants (including the restricted profile-column update). It is catalog verification only: it does not prove row-level outcomes. The disposable PostgreSQL pgTAP matrix and a separate staging run remain required for behavioral authorization evidence.


## Learner progress API contract

New progress writes use a versioned envelope: `{ "progress": { "schema_version": 1, "data": { ... } } }`. The API rejects unversioned writes and unknown schema versions. The `data` value must be a JSON object; nested structures are bounded (maximum depth 12, 5,000 visited values, 1,000 items per array, 200 keys per object, 128-character keys and 16,384-character strings), and prototype-sensitive keys are rejected. The request body remains subject to the 64 KiB limit. This is a transport/storage contract, not a claim that journals or reflections are approved for cloud collection. Existing records can still be read; the staging acceptance helper wraps a legacy snapshot in version 1 when restoring it. Any future schema change must add explicit compatibility/migration tests before deployment.
