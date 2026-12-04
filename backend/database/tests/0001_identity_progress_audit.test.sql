-- Integration tests for 0001_identity_progress_audit.sql.
-- Run only against a disposable local PostgreSQL/Supabase test database.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT extensions.plan(32);

INSERT INTO auth.users (id, raw_user_meta_data) VALUES
  ('10000000-0000-4000-8000-000000000001', '{"display_name":"Learner A"}'),
  ('10000000-0000-4000-8000-000000000002', '{"display_name":"Learner B"}'),
  ('10000000-0000-4000-8000-000000000003', '{"display_name":"Assigned Mentor"}'),
  ('10000000-0000-4000-8000-000000000004', '{"display_name":"Unassigned Mentor"}'),
  ('10000000-0000-4000-8000-000000000005', '{"display_name":"Administrator"}'),
  ('10000000-0000-4000-8000-000000000006', '{"display_name":"Learner C"}');

INSERT INTO public.user_roles (user_id, role) VALUES
  ('10000000-0000-4000-8000-000000000003', 'mentor'),
  ('10000000-0000-4000-8000-000000000004', 'mentor'),
  ('10000000-0000-4000-8000-000000000005', 'admin');

INSERT INTO public.mentor_assignments (mentor_id, learner_id)
VALUES ('10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001');

INSERT INTO public.learner_progress (user_id, progress) VALUES
  ('10000000-0000-4000-8000-000000000001', '{"module":"networking","completed":2}'),
  ('10000000-0000-4000-8000-000000000002', '{"module":"linux","completed":1}');

SELECT extensions.ok(
  (SELECT count(*) = 5 FROM pg_class c
   JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relname IN
     ('profiles','user_roles','mentor_assignments','learner_progress','audit_events')
     AND c.relrowsecurity),
  'RLS is enabled on every protected table'
);
SELECT extensions.ok(
  (SELECT count(*) = 1 FROM public.user_roles
   WHERE user_id = '10000000-0000-4000-8000-000000000006' AND role = 'learner'),
  'signup trigger assigns the default learner role'
);
SELECT extensions.ok(
  EXISTS (SELECT 1 FROM public.profiles WHERE id = '10000000-0000-4000-8000-000000000001'),
  'signup trigger creates a profile'
);

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000001","aal":"aal1"}', true);

SELECT extensions.ok((SELECT count(*) = 1 FROM public.profiles), 'learner A sees only their profile');
SELECT extensions.ok(
  (SELECT count(*) = 0 FROM public.profiles WHERE id = '10000000-0000-4000-8000-000000000002'),
  'learner A cannot read learner B profile'
);
SELECT extensions.results_eq(
  $query$UPDATE public.profiles SET display_name = 'Learner A Updated'
    WHERE id = '10000000-0000-4000-8000-000000000001' RETURNING id$query$,
  $query$SELECT '10000000-0000-4000-8000-000000000001'::uuid$query$,
  'learner A can update their own profile'
);
SELECT extensions.is_empty(
  $query$UPDATE public.profiles SET display_name = 'Tampered'
    WHERE id = '10000000-0000-4000-8000-000000000002' RETURNING id$query$,
  'learner A cannot update learner B profile'
);
SELECT extensions.ok((SELECT count(*) = 1 FROM public.user_roles), 'learner A sees only their own role');
SELECT extensions.ok(
  (SELECT count(*) = 0 FROM public.user_roles WHERE user_id = '10000000-0000-4000-8000-000000000002'),
  'learner A cannot inspect learner B role'
);
SELECT extensions.ok((SELECT count(*) = 1 FROM public.learner_progress), 'learner A sees their own progress');
SELECT extensions.ok(
  (SELECT count(*) = 0 FROM public.learner_progress WHERE user_id = '10000000-0000-4000-8000-000000000002'),
  'learner A cannot read learner B progress'
);
SELECT extensions.results_eq(
  $query$UPDATE public.learner_progress SET progress = '{"owner_update":true}'
    WHERE user_id = '10000000-0000-4000-8000-000000000001' RETURNING user_id$query$,
  $query$SELECT '10000000-0000-4000-8000-000000000001'::uuid$query$,
  'learner A can update their own progress'
);
SELECT extensions.is_empty(
  $query$UPDATE public.learner_progress SET progress = '{"tampered":true}'
    WHERE user_id = '10000000-0000-4000-8000-000000000002' RETURNING user_id$query$,
  'learner A cannot update learner B progress'
);
SELECT extensions.is_empty(
  $query$DELETE FROM public.learner_progress
    WHERE user_id = '10000000-0000-4000-8000-000000000002' RETURNING user_id$query$,
  'learner A cannot delete learner B progress'
);
SELECT extensions.throws_ok(
  $query$INSERT INTO public.learner_progress (user_id, progress)
    VALUES ('10000000-0000-4000-8000-000000000002', '{"forged":true}')$query$,
  '42501', NULL, 'learner A cannot insert progress for learner B'
);

RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000003","aal":"aal2"}', true);
SELECT extensions.ok(
  (SELECT count(*) = 1 FROM public.learner_progress
   WHERE user_id = '10000000-0000-4000-8000-000000000001'),
  'assigned AAL2 mentor can read assigned learner progress'
);
SELECT extensions.ok(
  (SELECT count(*) = 0 FROM public.learner_progress
   WHERE user_id = '10000000-0000-4000-8000-000000000002'),
  'assigned mentor cannot read unassigned learner progress'
);

RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000004","aal":"aal2"}', true);
SELECT extensions.ok((SELECT count(*) = 0 FROM public.learner_progress),
  'unassigned mentor cannot read learner progress');

RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000005', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000005","aal":"aal2"}', true);
SELECT extensions.ok((SELECT count(*) = 2 FROM public.learner_progress),
  'AAL2 administrator can read all seeded learner progress');
SELECT extensions.ok((SELECT public.has_app_role('admin')),
  'administrator role is recognized with AAL2');

RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000005', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000005","aal":"aal1"}', true);
SELECT extensions.ok(NOT public.has_app_role('admin'),
  'administrator privileges are withheld without AAL2');

RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000001","aal":"aal1"}', true);
SELECT extensions.ok((SELECT count(*) = 0 FROM public.audit_events),
  'ordinary learner cannot read audit events');
SELECT extensions.throws_ok(
  $query$INSERT INTO public.user_roles (user_id, role)
    VALUES ('10000000-0000-4000-8000-000000000006', 'admin')$query$,
  '42501', NULL, 'learner cannot grant application roles'
);
SELECT extensions.throws_ok(
  $query$INSERT INTO public.mentor_assignments (mentor_id, learner_id)
    VALUES ('10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000006')$query$,
  '42501', NULL, 'learner cannot create mentor assignments'
);
SELECT extensions.throws_ok(
  $query$INSERT INTO public.audit_events (actor_id, action, target_type, target_id)
    VALUES ('10000000-0000-4000-8000-000000000001', 'progress.updated',
      'learner_progress', '10000000-0000-4000-8000-000000000001')$query$,
  '42501', NULL, 'learner cannot forge audit events'
);
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000006', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000006","aal":"aal1"}', true);
SELECT extensions.results_eq(
  $query$INSERT INTO public.learner_progress (user_id, progress)
    VALUES ('10000000-0000-4000-8000-000000000006', '{"self_service":true}')
    RETURNING user_id$query$,
  $query$SELECT '10000000-0000-4000-8000-000000000006'::uuid$query$,
  'learner C can create their own progress'
);
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000001","aal":"aal1"}', true);
SELECT extensions.results_eq(
  $query$DELETE FROM public.learner_progress
    WHERE user_id = '10000000-0000-4000-8000-000000000001' RETURNING user_id$query$,
  $query$SELECT '10000000-0000-4000-8000-000000000001'::uuid$query$,
  'learner A can delete their own progress'
);

RESET ROLE;
SELECT extensions.ok(
  EXISTS (SELECT 1 FROM public.audit_events
    WHERE actor_id = '10000000-0000-4000-8000-000000000001'
      AND action = 'progress.deleted'
      AND target_type = 'learner_progress'
      AND target_id = '10000000-0000-4000-8000-000000000001'),
  'progress deletion writes actor and target metadata to the audit trail'
);
SELECT extensions.ok(
  NOT EXISTS (SELECT 1 FROM pg_attribute
    WHERE attrelid = 'public.audit_events'::regclass
      AND attname = 'progress' AND NOT attisdropped),
  'audit table does not contain learner progress payloads'
);
SELECT extensions.ok(
  NOT has_table_privilege('authenticated', 'public.user_roles', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.user_roles', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.user_roles', 'DELETE')
  AND NOT has_table_privilege('authenticated', 'public.mentor_assignments', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.mentor_assignments', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.mentor_assignments', 'DELETE')
  AND NOT has_table_privilege('authenticated', 'public.audit_events', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.audit_events', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.audit_events', 'DELETE'),
  'authenticated clients have no direct mutation grants on roles, assignments or audit events'
);

SELECT extensions.ok(
  NOT has_table_privilege('anon', 'public.profiles', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.user_roles', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.mentor_assignments', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.learner_progress', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.audit_events', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.profiles', 'INSERT')
  AND NOT has_table_privilege('anon', 'public.user_roles', 'INSERT')
  AND NOT has_table_privilege('anon', 'public.mentor_assignments', 'INSERT')
  AND NOT has_table_privilege('anon', 'public.learner_progress', 'INSERT')
  AND NOT has_table_privilege('anon', 'public.audit_events', 'INSERT'),
  'anonymous role has no read or insert grants on protected tables'
);

SET LOCAL ROLE anon;
SELECT extensions.throws_ok(
  $query$SELECT * FROM public.profiles$query$,
  '42501', NULL, 'anonymous role cannot query protected profile data'
);
RESET ROLE;

SELECT * FROM extensions.finish();
ROLLBACK;
