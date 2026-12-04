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
