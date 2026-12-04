-- Read-only post-migration verification for the staging baseline.
-- Run with a privileged staging database role. This checks catalog state, not row-level
-- behavior; execute the pgTAP authorization suite separately for behavioral RLS evidence.
DO $$
DECLARE
  required_table text;
  required_policy text;
  required_trigger text;
  table_names text[] := ARRAY[
    'profiles', 'user_roles', 'mentor_assignments',
    'learner_progress', 'audit_events'
  ];
  policy_expectations text[][] := ARRAY[
    ARRAY['profiles_select_own', 'profiles', 'SELECT'],
    ARRAY['profiles_update_own', 'profiles', 'UPDATE'],
    ARRAY['roles_select_own_or_admin', 'user_roles', 'SELECT'],
    ARRAY['mentor_assignments_select_assigned_or_admin', 'mentor_assignments', 'SELECT'],
    ARRAY['learner_progress_select_owner_mentor_or_admin', 'learner_progress', 'SELECT'],
    ARRAY['learner_progress_insert_owner', 'learner_progress', 'INSERT'],
    ARRAY['learner_progress_update_owner', 'learner_progress', 'UPDATE'],
    ARRAY['learner_progress_delete_owner', 'learner_progress', 'DELETE'],
    ARRAY['audit_events_select_admin', 'audit_events', 'SELECT']
  ];
  trigger_expectations text[][] := ARRAY[
    ARRAY['on_auth_user_created', 'auth', 'users', 'handle_new_auth_user'],
    ARRAY['learner_progress_audit', 'public', 'learner_progress', 'audit_learner_progress_change'],
    ARRAY['profiles_set_updated_at', 'public', 'profiles', 'set_updated_at'],
    ARRAY['learner_progress_set_updated_at', 'public', 'learner_progress', 'set_updated_at']
  ];
  item text[];
BEGIN
  FOREACH required_table IN ARRAY table_names LOOP
    IF to_regclass('public.' || required_table) IS NULL THEN
      RAISE EXCEPTION 'Required staging table is missing: public.%', required_table;
    END IF;
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = to_regclass('public.' || required_table)) THEN
      RAISE EXCEPTION 'RLS is not enabled on public.%', required_table;
    END IF;
  END LOOP;

  FOREACH item SLICE 1 IN ARRAY policy_expectations LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
       WHERE schemaname = 'public'
         AND policyname = item[1]
         AND tablename = item[2]
         AND cmd = item[3]
         AND roles::text[] @> ARRAY['authenticated']::text[]
    ) THEN
      RAISE EXCEPTION 'Required policy/table/command/role combination is missing: %', item;
    END IF;
  END LOOP;

  FOREACH item SLICE 1 IN ARRAY trigger_expectations LOOP
    IF NOT EXISTS (
      SELECT 1
        FROM pg_trigger t
        JOIN pg_class c ON c.oid = t.tgrelid
        JOIN pg_namespace n ON n.oid = c.relnamespace
        JOIN pg_proc p ON p.oid = t.tgfoid
        JOIN pg_namespace fn ON fn.oid = p.pronamespace
       WHERE NOT t.tgisinternal
         AND t.tgname = item[1]
         AND n.nspname = item[2]
         AND c.relname = item[3]
         AND fn.nspname = 'public'
         AND p.proname = item[4]
    ) THEN
      RAISE EXCEPTION 'Required trigger is missing or attached to the wrong relation/function: %', item;
    END IF;
  END LOOP;

  IF to_regtype('public.app_role') IS NULL
     OR NOT EXISTS (
       SELECT 1 FROM pg_enum e
       JOIN pg_type t ON t.oid = e.enumtypid
       JOIN pg_namespace n ON n.oid = t.typnamespace
       WHERE n.nspname = 'public' AND t.typname = 'app_role'
       GROUP BY t.oid
       HAVING array_agg(e.enumlabel::text ORDER BY e.enumsortorder)
              = ARRAY['learner', 'mentor', 'admin']::text[]
     ) THEN
    RAISE EXCEPTION 'The public.app_role enum is missing or does not match the reviewed role set';
  END IF;

  IF to_regprocedure('public.has_app_role(public.app_role)') IS NULL
     OR to_regprocedure('public.audit_learner_progress_change()') IS NULL
     OR to_regprocedure('public.handle_new_auth_user()') IS NULL
     OR to_regprocedure('public.set_updated_at()') IS NULL THEN
    RAISE EXCEPTION 'Required security or timestamp functions are missing';
  END IF;

  -- Security-definer routines must pin search_path to the empty string.
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN ('has_app_role', 'handle_new_auth_user', 'audit_learner_progress_change')
      AND (NOT p.prosecdef OR NOT coalesce(p.proconfig, ARRAY[]::text[]) @> ARRAY['search_path=""']::text[])
  ) THEN
    RAISE EXCEPTION 'A security-definer routine is missing SECURITY DEFINER or an empty search_path';
  END IF;

  -- Anonymous users must have no table privileges on any application table.
  FOREACH required_table IN ARRAY table_names LOOP
    IF has_table_privilege('anon', 'public.' || required_table, 'SELECT')
       OR has_table_privilege('anon', 'public.' || required_table, 'INSERT')
       OR has_table_privilege('anon', 'public.' || required_table, 'UPDATE')
       OR has_table_privilege('anon', 'public.' || required_table, 'DELETE')
       OR has_table_privilege('anon', 'public.' || required_table, 'TRUNCATE')
       OR has_table_privilege('anon', 'public.' || required_table, 'REFERENCES')
       OR has_table_privilege('anon', 'public.' || required_table, 'TRIGGER') THEN
      RAISE EXCEPTION 'Anonymous role has unexpected table privileges on public.%', required_table;
    END IF;
  END LOOP;

  -- Authenticated clients may read their RLS-filtered role/assignment/audit rows,
  -- but cannot mutate privileged metadata or audit records.
  IF has_table_privilege('authenticated', 'public.user_roles', 'INSERT')
     OR has_table_privilege('authenticated', 'public.user_roles', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.user_roles', 'DELETE')
     OR has_table_privilege('authenticated', 'public.mentor_assignments', 'INSERT')
     OR has_table_privilege('authenticated', 'public.mentor_assignments', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.mentor_assignments', 'DELETE')
     OR has_table_privilege('authenticated', 'public.audit_events', 'INSERT')
     OR has_table_privilege('authenticated', 'public.audit_events', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.audit_events', 'DELETE')
     OR has_table_privilege('authenticated', 'public.audit_events', 'TRUNCATE') THEN
    RAISE EXCEPTION 'Authenticated clients have unexpected privileged-table mutation grants';
  END IF;

  IF NOT has_table_privilege('authenticated', 'public.profiles', 'SELECT')
     OR NOT has_column_privilege('authenticated', 'public.profiles', 'display_name', 'UPDATE')
     OR has_column_privilege('authenticated', 'public.profiles', 'id', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.profiles', 'INSERT')
     OR has_table_privilege('authenticated', 'public.profiles', 'DELETE')
     OR NOT has_table_privilege('authenticated', 'public.user_roles', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.mentor_assignments', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.audit_events', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.learner_progress', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.learner_progress', 'INSERT')
     OR NOT has_table_privilege('authenticated', 'public.learner_progress', 'UPDATE')
     OR NOT has_table_privilege('authenticated', 'public.learner_progress', 'DELETE') THEN
    RAISE EXCEPTION 'Authenticated grants do not match the reviewed application access model';
  END IF;

  IF has_function_privilege('anon', 'public.has_app_role(public.app_role)', 'EXECUTE')
     OR EXISTS (
       SELECT 1
       FROM pg_proc p
       CROSS JOIN LATERAL aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) acl
       JOIN pg_namespace n ON n.oid = p.pronamespace
       WHERE n.nspname = 'public'
         AND p.proname = 'has_app_role'
         AND acl.grantee = 0
         AND acl.privilege_type = 'EXECUTE'
     ) THEN
    RAISE EXCEPTION 'has_app_role execution is exposed to anon or PUBLIC';
  END IF;
END
$$;

SELECT 'staging_schema_verification=passed' AS result;
