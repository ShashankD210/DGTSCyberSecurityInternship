-- Fail closed unless this is a clean Supabase staging schema for the baseline migration.
DO $$
DECLARE
  missing_roles text[];
BEGIN
  IF to_regclass('auth.users') IS NULL
     OR to_regprocedure('auth.uid()') IS NULL
     OR to_regprocedure('auth.jwt()') IS NULL THEN
    RAISE EXCEPTION 'Supabase Auth schema/functions are not available; refusing migration';
  END IF;

  SELECT array_agg(required_role)
    INTO missing_roles
    FROM unnest(ARRAY['anon', 'authenticated']::text[]) AS roles(required_role)
   WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = required_role);

  IF missing_roles IS NOT NULL THEN
    RAISE EXCEPTION 'Required Supabase database roles are missing: %', missing_roles;
  END IF;

  IF to_regtype('public.app_role') IS NOT NULL
     OR to_regclass('public.profiles') IS NOT NULL
     OR to_regclass('public.user_roles') IS NOT NULL
     OR to_regclass('public.mentor_assignments') IS NOT NULL
     OR to_regclass('public.learner_progress') IS NOT NULL
     OR to_regclass('public.audit_events') IS NOT NULL
     OR to_regprocedure('public.handle_new_auth_user()') IS NOT NULL
     OR to_regprocedure('public.audit_learner_progress_change()') IS NOT NULL
     OR to_regprocedure('public.set_updated_at()') IS NOT NULL THEN
    RAISE EXCEPTION 'Baseline objects already exist or are partially installed; refusing to reapply non-idempotent migration';
  END IF;
END
$$;
