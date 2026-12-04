import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkMigrationSecurity } from "../scripts/check-migration-security.js";

const migration = readFileSync(new URL("../../database/migrations/0001_identity_progress_audit.sql", import.meta.url), "utf8");

test("accepts the current migration and its documented security invariants", () => {
  assert.deepEqual(checkMigrationSecurity(migration), []);
});

test("detects RLS disabled on a sensitive table", () => {
  const changed = migration.replace("alter table public.learner_progress enable row level security;", "");
  assert.ok(checkMigrationSecurity(changed).some((issue) => issue.includes("RLS must be enabled on public.learner_progress")));
});

test("detects an owner policy weakened to unrestricted access", () => {
  const changed = migration.replace("using (user_id = auth.uid()) with check (user_id = auth.uid());",
    "using (true) with check (true);");
  assert.ok(checkMigrationSecurity(changed).some((issue) => issue.includes("progress update policy")));
});

test("detects client mutation privileges on the audit table", () => {
  const changed = migration.replace("grant select on public.audit_events to authenticated;",
    "grant select, update on public.audit_events to authenticated;");
  assert.ok(checkMigrationSecurity(changed).some((issue) => issue.includes("audit_events must not grant")));
});

test("detects a security-definer function without a locked search_path", () => {
  const changed = migration.replace("security definer\\nset search_path = '';", "security definer;");
  assert.ok(checkMigrationSecurity(changed).some((issue) => issue.includes("security-definer function")));
});

test("detects audit payload collection", () => {
  const changed = migration.replace("(actor_id, action, target_type, target_id)",
    "(actor_id, action, target_type, target_id, progress)");
  assert.ok(checkMigrationSecurity(changed).some((issue) => issue.includes("metadata only")));
});
