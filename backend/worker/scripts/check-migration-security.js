import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const migrationPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../database/migrations/0001_identity_progress_audit.sql");

function stripSqlComments(sql) {
  return sql.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
}

export function checkMigrationSecurity(source) {
  const sql = stripSqlComments(String(source)).toLowerCase();
  const errors = [];
  const requireMatch = (pattern, message) => {
    if (!pattern.test(sql)) errors.push(message);
  };
  const requirePolicy = (name, pattern, message) => {
    const start = sql.indexOf("create policy " + name);
    const end = start < 0 ? -1 : sql.indexOf(";", start);
    const block = start < 0 || end < 0 ? "" : sql.slice(start, end + 1);
    if (!block || !pattern.test(block)) errors.push(message);
  };

  for (const table of ["profiles", "user_roles", "mentor_assignments", "learner_progress", "audit_events"]) {
    requireMatch(new RegExp("alter\\s+table\\s+public\\." + table + "\\s+enable\\s+row\\s+level\\s+security"),
      "RLS must be enabled on public." + table);
  }

  requirePolicy("profiles_select_own", /for\s+select\s+to\s+authenticated[\s\S]*?using\s*\(\s*id\s*=\s*auth\.uid\(\s*\)/,
    "profiles select policy must be owner-scoped");
  requirePolicy("profiles_update_own", /for\s+update\s+to\s+authenticated[\s\S]*?using\s*\(\s*id\s*=\s*auth\.uid\(\s*\)[\s\S]*?with\s+check\s*\(\s*id\s*=\s*auth\.uid\(\s*\)/,
    "profiles update policy must enforce owner scope in USING and WITH CHECK");
  requirePolicy("roles_select_own_or_admin", /for\s+select\s+to\s+authenticated[\s\S]*?user_id\s*=\s*auth\.uid\(\s*\)[\s\S]*?has_app_role\s*\(\s*'admin'\s*\)/,
    "role reads must be limited to self or an authorized administrator");
  requirePolicy("mentor_assignments_select_assigned_or_admin", /for\s+select\s+to\s+authenticated[\s\S]*?mentor_id\s*=\s*auth\.uid\(\s*\)[\s\S]*?has_app_role\s*\(\s*'admin'\s*\)/,
    "mentor assignment reads must be limited to assigned mentor or administrator");
  requirePolicy("learner_progress_select_owner_mentor_or_admin", /for\s+select\s+to\s+authenticated[\s\S]*?user_id\s*=\s*auth\.uid\(\s*\)[\s\S]*?has_app_role\s*\(\s*'admin'\s*\)[\s\S]*?has_app_role\s*\(\s*'mentor'\s*\)[\s\S]*?mentor_assignments[\s\S]*?ma\.mentor_id\s*=\s*auth\.uid\(\s*\)[\s\S]*?ma\.learner_id\s*=\s*learner_progress\.user_id/,
    "progress reads must enforce owner, assigned mentor and administrator scopes");

  requirePolicy("learner_progress_insert_owner", /for\s+insert\s+to\s+authenticated[\s\S]*?with\s+check\s*\(\s*user_id\s*=\s*auth\.uid\(\s*\)/,
    "progress insert policy must be owner-scoped");
  requirePolicy("learner_progress_update_owner", /for\s+update\s+to\s+authenticated[\s\S]*?using\s*\(\s*user_id\s*=\s*auth\.uid\(\s*\)[\s\S]*?with\s+check\s*\(\s*user_id\s*=\s*auth\.uid\(\s*\)/,
    "progress update policy must enforce owner scope in USING and WITH CHECK");
  requirePolicy("learner_progress_delete_owner", /for\s+delete\s+to\s+authenticated[\s\S]*?using\s*\(\s*user_id\s*=\s*auth\.uid\(\s*\)/,
    "progress delete policy must be owner-scoped");
  requirePolicy("audit_events_select_admin", /for\s+select\s+to\s+authenticated[\s\S]*?has_app_role\s*\(\s*'admin'\s*\)/,
    "audit events must be readable only by authorized administrators");

  const policyStatements = [...sql.matchAll(/create\\s+policy[\\s\\S]*?;/g)].map((match) => match[0]);
  for (const table of ["user_roles", "mentor_assignments", "audit_events"]) {
    const hasMutation = policyStatements.some((statement) =>
      statement.includes("on public." + table) && /for\\s+(insert|update|delete)/.test(statement));
    if (hasMutation) errors.push("client mutation policies are forbidden on public." + table);
  }

  const functions = [...sql.matchAll(/create\s+or\s+replace\s+function\s+([\w.]+)[\s\S]*?\$\$;/g)];
  for (const match of functions) {
    if (/security\s+definer/.test(match[0]) && !/set\s+search_path\s*=\s*''/.test(match[0])) {
      errors.push("security-definer function " + match[1] + " must set an empty search_path");
    }
  }
  if (!functions.length) errors.push("migration must define expected database functions");

  requireMatch(/values\s*\(\s*new\.id\s*,\s*'learner'\s*\)/,
    "new auth users must receive only the default learner role");
  requireMatch(/insert\s+into\s+public\.audit_events\s*\(\s*actor_id\s*,\s*action\s*,\s*target_type\s*,\s*target_id\s*\)/,
    "audit trigger must record metadata only, never progress content");
  if (/insert\s+into\s+public\.audit_events\s*\([^)]*progress/i.test(sql)) {
    errors.push("audit events must not store learner progress payloads");
  }

  const auditGrants = [...sql.matchAll(/grant\s+([^;]+?)\s+on\s+public\.audit_events\s+to\s+([^;]+);/g)];
  if (auditGrants.some((match) => /\b(insert|update|delete|all)\b/.test(match[1]))) {
    errors.push("audit_events must not grant client insert, update, delete or all privileges");
  }
  if (!auditGrants.some((match) => /\bselect\b/.test(match[1]) && /authenticated/.test(match[2]))) {
    errors.push("authenticated users may receive SELECT on audit_events only through RLS");
  }
  const roleGrants = [...sql.matchAll(/grant\s+([^;]+?)\s+on\s+public\.user_roles\s+to\s+authenticated/gi)];
  if (roleGrants.some((match) => /\b(insert|update|delete|all)\b/i.test(match[1]))) {
    errors.push("authenticated users must not receive role mutation privileges");
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = checkMigrationSecurity(readFileSync(migrationPath, "utf8"));
  if (errors.length) {
    console.error("Database migration security checks failed:");
    for (const error of errors) console.error("- " + error);
    process.exitCode = 1;
  } else {
    console.log("Database migration source-level security checks passed.");
    console.log("Note: this does not replace live PostgreSQL/Supabase RLS integration tests.");
  }
}
