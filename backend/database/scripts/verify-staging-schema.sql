-- Read-only post-migration verification for the staging baseline.
DO $$
DECLARE
  required_table text;
  required_policy text;
  required_trigger text;
  table_names text[] := ARRAY[
    'profiles', 'user_roles', 'mentor_assignments',
    'learner_progress', 'audit_events'
  ];
  policy_names text[] := ARRAY[
    'profiles_select_own', 'profiles_update_own',
    'roles_select_own_or_admin', 'mentor_assignments_select_assigned_or_admin',
    'learner_progress_select_owner_mentor_or_admin', 'learner_progress_insert_owner',
    'learner_progress_update_owner', 'learner_progress_delete_owner',
    'audit_events_select_admin'
  ];
  trigger_names text[] := ARRAY[
    'on_auth_user_created', 'learner_progress_audit',
    'profiles_set_updated_at', 'learner_progress_set_updated_at'
  ];
BEGIN
  FOREACH required_table IN ARRAY table_names LOOP
    IF to_regclass('public.' || required_table) IS NULL THEN
      RAISE EXCEPTION 'Required staging table is missing: public.%', required_table;
    END IF;
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = to_regclass('public.' || required_table)) THEN
      RAISE EXCEPTION 'RLS is not enabled on public.%', required_table;
    END IF;
  END LOOP;

  FOREACH required_policy IN ARRAY policy_names LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
       WHERE schemaname = 'public' AND policyname = required_policy
    ) THEN
      RAISE EXCEPTION 'Required RLS policy is missing: %', required_policy;
    END IF;
  END LOOP;

  FOREACH required_trigger IN ARRAY trigger_names LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_trigger
       WHERE NOT tgisinternal AND tgname = required_trigger
    ) THEN
      RAISE EXCEPTION 'Required trigger is missing: %', required_trigger;
    END IF;
  END LOOP;

  IF to_regprocedure('public.has_app_role(public.app_role)') IS NULL
     OR to_regprocedure('public.audit_learner_progress_change()') IS NULL
     OR to_regprocedure('public.handle_new_auth_user()') IS NULL THEN
    RAISE EXCEPTION 'Required security functions are missing';
  END IF;

  IF has_table_privilege('anon', 'public.profiles', 'SELECT')
     OR has_table_privilege('anon', 'public.profiles', 'INSERT')
     OR has_table_privilege('anon', 'public.profiles', 'UPDATE')
     OR has_table_privilege('anon', 'public.profiles', 'DELETE')
     OR has_table_privilege('anon', 'public.user_roles', 'SELECT')
     OR has_table_privilege('anon', 'public.user_roles', 'INSERT')
     OR has_table_privilege('anon', 'public.mentor_assignments', 'SELECT')
     OR has_table_privilege('anon', 'public.mentor_assignments', 'INSERT')
     OR has_table_privilege('anon', 'public.learner_progress', 'SELECT')
     OR has_table_privilege('anon', 'public.learner_progress', 'INSERT')
     OR has_table_privilege('anon', 'public.learner_progress', 'UPDATE')
     OR has_table_privilege('anon', 'public.learner_progress', 'DELETE')
     OR has_table_privilege('anon', 'public.audit_events', 'SELECT')
     OR has_table_privilege('anon', 'public.audit_events', 'INSERT') THEN
    RAISE EXCEPTION 'Anonymous table grants do not match the expected deny-by-default posture';
  END IF;

  IF has_table_privilege('authenticated', 'public.user_roles', 'INSERT')
     OR has_table_privilege('authenticated', 'public.user_roles', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.user_roles', 'DELETE')
     OR has_table_privilege('authenticated', 'public.mentor_assignments', 'INSERT')
     OR has_table_privilege('authenticated', 'public.mentor_assignments', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.mentor_assignments', 'DELETE')
     OR has_table_privilege('authenticated', 'public.audit_events', 'INSERT')
     OR has_table_privilege('authenticated', 'public.audit_events', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.audit_events', 'DELETE') THEN
    RAISE EXCEPTION 'Authenticated clients have unexpected privileged-table mutation grants';
  END IF;

  IF NOT has_table_privilege('authenticated', 'public.learner_progress', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.learner_progress', 'INSERT')
     OR NOT has_table_privilege('authenticated', 'public.learner_progress', 'UPDATE')
     OR NOT has_table_privilege('authenticated', 'public.learner_progress', 'DELETE') THEN
    RAISE EXCEPTION 'Authenticated learner progress grants are incomplete';
  END IF;
END
$$;

SELECT 'staging_schema_verification=passed' AS result;
