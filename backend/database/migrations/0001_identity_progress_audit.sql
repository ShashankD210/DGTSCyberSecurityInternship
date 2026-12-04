-- Supabase PostgreSQL baseline for learner identity, scoped progress and audit.
-- Apply only to a new/staging project first. Review and back up before production.
begin;

create type public.app_role as enum ('learner', 'mentor', 'admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null default 'learner',
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users(id) on delete set null,
  primary key (user_id, role)
);

create table public.mentor_assignments (
  mentor_id uuid not null references auth.users(id) on delete cascade,
  learner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  primary key (mentor_id, learner_id),
  check (mentor_id <> learner_id)
);

create table public.learner_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  progress jsonb not null default '{}'::jsonb check (jsonb_typeof(progress) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('progress.created', 'progress.updated', 'progress.deleted')),
  target_type text not null check (target_type = 'learner_progress'),
  target_id uuid,
  created_at timestamptz not null default now()
);

create index mentor_assignments_learner_idx on public.mentor_assignments (learner_id);
create index audit_events_created_at_idx on public.audit_events (created_at desc);
create index audit_events_actor_idx on public.audit_events (actor_id, created_at desc);

create or replace function public.has_app_role(required_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    (required_role = 'learner' or coalesce(auth.jwt() ->> 'aal', '') = 'aal2')
    and exists (
      select 1 from public.user_roles
      where user_id = auth.uid() and role = required_role
    );
$$;

revoke all on function public.has_app_role(public.app_role) from public, anon;
grant execute on function public.has_app_role(public.app_role) to authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(new.raw_user_meta_data ->> 'display_name', 80), ''))
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'learner')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

create trigger learner_progress_set_updated_at
  before update on public.learner_progress
  for each row execute procedure public.set_updated_at();

create or replace function public.audit_learner_progress_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor uuid;
  target uuid;
  event_action text;
begin
  actor := auth.uid();
  if tg_op = 'DELETE' then
    target := old.user_id;
    event_action := 'progress.deleted';
  elsif tg_op = 'INSERT' then
    target := new.user_id;
    event_action := 'progress.created';
  else
    target := new.user_id;
    event_action := 'progress.updated';
  end if;

  insert into public.audit_events (actor_id, action, target_type, target_id)
  values (actor, event_action, 'learner_progress', target);

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger learner_progress_audit
  after insert or update or delete on public.learner_progress
  for each row execute procedure public.audit_learner_progress_change();

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.mentor_assignments enable row level security;
alter table public.learner_progress enable row level security;
alter table public.audit_events enable row level security;

create policy profiles_select_own on public.profiles
  for select to authenticated using (id = auth.uid());
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy roles_select_own_or_admin on public.user_roles
  for select to authenticated
  using (user_id = auth.uid() or public.has_app_role('admin'));

create policy mentor_assignments_select_assigned_or_admin on public.mentor_assignments
  for select to authenticated
  using (mentor_id = auth.uid() or public.has_app_role('admin'));

create policy learner_progress_select_owner_mentor_or_admin on public.learner_progress
  for select to authenticated
  using (
    user_id = auth.uid()
    or public.has_app_role('admin')
    or (
      public.has_app_role('mentor')
      and exists (
        select 1 from public.mentor_assignments ma
        where ma.mentor_id = auth.uid() and ma.learner_id = learner_progress.user_id
      )
    )
  );

create policy learner_progress_insert_owner on public.learner_progress
  for insert to authenticated with check (user_id = auth.uid());
create policy learner_progress_update_owner on public.learner_progress
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy learner_progress_delete_owner on public.learner_progress
  for delete to authenticated using (user_id = auth.uid());

create policy audit_events_select_admin on public.audit_events
  for select to authenticated using (public.has_app_role('admin'));

-- No client insert/update/delete policies exist for roles, mentor assignments or audit events.
revoke all on public.profiles, public.user_roles, public.mentor_assignments,
  public.learner_progress, public.audit_events from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant select on public.mentor_assignments to authenticated;
grant select, insert, update, delete on public.learner_progress to authenticated;
grant select on public.audit_events to authenticated;

commit;
