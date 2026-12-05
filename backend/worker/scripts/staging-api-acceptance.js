import process from "node:process";
import { appendFile, writeFile } from "node:fs/promises";
import { assertStagingWorkerOrigin } from "./staging-origin.js";

const required = [
  "STAGING_API_URL", "STAGING_SUPABASE_URL", "STAGING_SUPABASE_ANON_KEY",
  "STAGING_LEARNER_A_EMAIL", "STAGING_LEARNER_A_PASSWORD",
  "STAGING_LEARNER_B_EMAIL", "STAGING_LEARNER_B_PASSWORD"
];
for (const name of required) {
  if (!process.env[name]) {
    console.error(name + " is required for authenticated staging acceptance tests.");
    process.exit(1);
  }
}

function httpsOrigin(value, name) {
  let parsed;
  try { parsed = new URL(value); } catch {
    throw new Error(name + " must be a valid HTTPS origin.");
  }
  if (parsed.protocol !== "https:" || parsed.pathname !== "/" || parsed.search || parsed.hash) {
    throw new Error(name + " must be an HTTPS origin without a path, query or fragment.");
  }
  return parsed.origin;
}

const api = assertStagingWorkerOrigin(process.env.STAGING_API_URL || "");
const supabase = httpsOrigin(process.env.STAGING_SUPABASE_URL, "STAGING_SUPABASE_URL");
const anonKey = process.env.STAGING_SUPABASE_ANON_KEY;

async function fetchJson(url, init = {}) {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000), ...init });
  let body = null;
  try { body = await response.json(); } catch { /* status assertion reports safe failure */ }
  return { response, body };
}

async function signIn(email, password) {
  const { response, body } = await fetchJson(supabase + "/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: { apikey: anonKey, "content-type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  if (!response.ok || typeof body?.access_token !== "string") {
    throw new Error("Staging test learner sign-in failed; verify confirmed test accounts and staging Auth configuration.");
  }
  if (typeof body?.user?.id !== "string" || !body.user.id) {
    throw new Error("Staging Auth did not return a stable learner identity.");
  }
  return { accessToken: body.access_token, userId: body.user.id };
}

async function apiRequest(path, token, init = {}) {
  return fetchJson(api + path, {
    ...init,
    headers: {
      ...(token ? { authorization: "Bearer " + token } : {}),
      ...(init.body ? { "content-type": "application/json" } : {}),
      ...(init.headers || {})
    }
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function restoreProgress(token, originalProgress) {
  if (originalProgress === null) {
    const result = await apiRequest("/v1/progress", token, { method: "DELETE" });
    if (result.response.status !== 204) throw new Error("A staging test progress cleanup request failed.");
  } else {
    const result = await apiRequest("/v1/progress", token, {
      method: "PUT", body: JSON.stringify({ progress: originalProgress?.schema_version === 1
        ? originalProgress : { schema_version: 1, data: originalProgress } })
    });
    if (!result.response.ok) throw new Error("A staging test progress restoration request failed.");
  }
}

const runId = crypto.randomUUID();
const markerA = "staging-a-" + runId;
const markerB = "staging-b-" + runId;
let tokenA;
let tokenB;
let originalProgressA = null;
let originalProgressB = null;
let snapshotAReady = false;
let snapshotBReady = false;
let primaryError;

try {
  const health = await apiRequest("/healthz");
  assert(health.response.ok && health.body?.ok === true, "Staging health endpoint failed.");

  const anonymous = await apiRequest("/v1/profile");
  assert(anonymous.response.status === 401 && anonymous.body?.error === "unauthorized",
    "Anonymous profile access was not denied.");

  const [identityA, identityB] = await Promise.all([
    signIn(process.env.STAGING_LEARNER_A_EMAIL, process.env.STAGING_LEARNER_A_PASSWORD),
    signIn(process.env.STAGING_LEARNER_B_EMAIL, process.env.STAGING_LEARNER_B_PASSWORD)
  ]);
  tokenA = identityA.accessToken;
  tokenB = identityB.accessToken;
  assert(identityA.userId !== identityB.userId,
    "Staging acceptance credentials must belong to two distinct Auth users.");

  const [profileA, profileB] = await Promise.all([
    apiRequest("/v1/profile", tokenA), apiRequest("/v1/profile", tokenB)
  ]);
  assert(profileA.response.ok && typeof profileA.body?.profile?.id === "string",
    "Learner A profile lookup failed; check that the migration created its profile.");
  assert(profileB.response.ok && typeof profileB.body?.profile?.id === "string",
    "Learner B profile lookup failed; check that the migration created its profile.");
  assert(profileA.body.profile.id === identityA.userId && profileB.body.profile.id === identityB.userId,
    "API profile identity does not match the authenticated Supabase Auth subject.");
  assert(profileA.body.profile.id !== profileB.body.profile.id,
    "Staging acceptance accounts must be two distinct learners.");

  const [beforeA, beforeB] = await Promise.all([
    apiRequest("/v1/progress", tokenA), apiRequest("/v1/progress", tokenB)
  ]);
  assert(beforeA.response.ok && (beforeA.body?.progress === null ||
    (beforeA.body.progress && typeof beforeA.body.progress === "object" && !Array.isArray(beforeA.body.progress))),
  "Could not snapshot learner A's current progress.");
  assert(beforeB.response.ok && (beforeB.body?.progress === null ||
    (beforeB.body.progress && typeof beforeB.body.progress === "object" && !Array.isArray(beforeB.body.progress))),
  "Could not snapshot learner B's current progress.");
  originalProgressA = beforeA.body.progress;
  originalProgressB = beforeB.body.progress;
  snapshotAReady = true;
  snapshotBReady = true;

  const [writeA, writeB] = await Promise.all([
    apiRequest("/v1/progress", tokenA, {
      method: "PUT", body: JSON.stringify({ progress: { schema_version: 1, data: { staging_acceptance_marker: markerA } } })
    }),
    apiRequest("/v1/progress", tokenB, {
      method: "PUT", body: JSON.stringify({ progress: { schema_version: 1, data: { staging_acceptance_marker: markerB } } })
    })
  ]);
  assert(writeA.response.ok && writeA.body?.saved === true, "Learner A progress write failed.");
  assert(writeB.response.ok && writeB.body?.saved === true, "Learner B progress write failed.");

  const [readA, readB] = await Promise.all([
    apiRequest("/v1/progress", tokenA), apiRequest("/v1/progress", tokenB)
  ]);
  assert(readA.response.ok && readA.body?.progress?.schema_version === 1 && readA.body?.progress?.data?.staging_acceptance_marker === markerA,
    "Learner A did not read back their own progress.");
  assert(readB.response.ok && readB.body?.progress?.schema_version === 1 && readB.body?.progress?.data?.staging_acceptance_marker === markerB,
    "Learner B did not read back their own progress.");
  assert(readA.body.progress.data.staging_acceptance_marker !== markerB &&
         readB.body.progress.data.staging_acceptance_marker !== markerA,
    "Cross-learner progress isolation failed.");

  const forged = await apiRequest("/v1/progress", tokenA, {
    method: "PUT",
    body: JSON.stringify({ user_id: profileB.body.profile.id, progress: { forged: true } })
  });
  assert(forged.response.status === 400 && forged.body?.error === "invalid_payload",
    "API accepted a client-supplied learner identity.");

  const targetedRead = await apiRequest("/v1/progress?user_id=" + encodeURIComponent(profileB.body.profile.id), tokenA);
  assert(targetedRead.response.ok &&
         targetedRead.body?.progress?.schema_version === 1 &&
         targetedRead.body?.progress?.data?.staging_acceptance_marker === markerA,
    "A learner could retrieve another learner's progress through a target-user query.");

  const [deleteA, deleteB] = await Promise.all([
    apiRequest("/v1/progress", tokenA, { method: "DELETE" }),
    apiRequest("/v1/progress", tokenB, { method: "DELETE" })
  ]);
  assert(deleteA.response.status === 204 && deleteB.response.status === 204,
    "Learner-owned progress deletion did not return the expected no-content response.");
  const [afterDeleteA, afterDeleteB] = await Promise.all([
    apiRequest("/v1/progress", tokenA), apiRequest("/v1/progress", tokenB)
  ]);
  assert(afterDeleteA.response.ok && afterDeleteA.body?.progress === null &&
         afterDeleteB.response.ok && afterDeleteB.body?.progress === null,
    "Deleted learner progress remained readable.");

  console.log("Authenticated staging acceptance passed: Auth-subject/profile binding, two distinct learner identities, owner-scoped progress read/write/delete, cross-learner isolation and identity-forgery rejection.");
} catch (error) {
  primaryError = error;
} finally {
  const cleanupErrors = [];
  if (tokenA && snapshotAReady) {
    try { await restoreProgress(tokenA, originalProgressA); }
    catch { cleanupErrors.push("Learner A staging progress could not be restored."); }
  }
  if (tokenB && snapshotBReady) {
    try { await restoreProgress(tokenB, originalProgressB); }
    catch { cleanupErrors.push("Learner B staging progress could not be restored."); }
  }
  if (primaryError) throw primaryError;
  if (cleanupErrors.length) throw new Error(cleanupErrors.join(" "));
}


console.log("Staging acceptance cleanup passed: pre-existing learner progress was restored.");

const evidence = {
  schemaVersion: 1,
  result: "passed",
  completedAt: new Date().toISOString(),
  source: {
    commit: process.env.GITHUB_SHA || null,
    runId: process.env.GITHUB_RUN_ID || null,
    runAttempt: process.env.GITHUB_RUN_ATTEMPT || null
  },
  targets: { workerOrigin: api, supabaseOrigin: supabase },
  checks: [
    "worker_health",
    "anonymous_profile_denied",
    "distinct_supabase_auth_identities",
    "api_profile_matches_auth_subject",
    "learner_progress_snapshot",
    "owner_scoped_progress_write_and_read",
    "cross_learner_progress_isolation",
    "client_identity_forgery_rejected",
    "target_user_query_cannot_cross_read",
    "learner_progress_delete",
    "deleted_progress_not_readable",
    "preexisting_progress_restored"
  ].map((name) => ({ name, result: "passed" }))
};

// Write a redacted, machine-readable evidence artifact when requested. The file excludes credentials,
// bearer tokens, account identifiers, learner IDs, or progress payloads.
if (process.env.STAGING_ACCEPTANCE_EVIDENCE_PATH) {
  await writeFile(process.env.STAGING_ACCEPTANCE_EVIDENCE_PATH, JSON.stringify(evidence, null, 2) + "\\n", { encoding: "utf8", mode: 0o600 });
}
if (process.env.GITHUB_STEP_SUMMARY) {
  const summary = [
    "## Authenticated staging acceptance",
    "",
    "| Field | Value |",
    "|---|---|",
    "| Result | PASS |",
    "| Completed (UTC) | " + evidence.completedAt + " |",
    "| Worker origin | " + evidence.targets.workerOrigin + " |",
    "| Supabase origin | " + evidence.targets.supabaseOrigin + " |",
    "| Checks | " + evidence.checks.length + " / " + evidence.checks.length + " passed |",
    "",
    "### Check results",
    "",
    ...evidence.checks.map((check) => "- [x] " + check.name),
    "",
    "> No credentials, bearer tokens, account identifiers or learner progress content are included.",
    "",
    "```json",
    JSON.stringify(evidence, null, 2),
    "```",
    ""
  ].join("\n");
  await appendFile(process.env.GITHUB_STEP_SUMMARY, summary, { encoding: "utf8" });
}

