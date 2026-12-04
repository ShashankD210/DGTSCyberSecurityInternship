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
