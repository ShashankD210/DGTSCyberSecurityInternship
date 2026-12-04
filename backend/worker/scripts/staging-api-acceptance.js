import process from "node:process";

const required = [
  "STAGING_API_URL",
  "STAGING_SUPABASE_URL",
  "STAGING_SUPABASE_ANON_KEY",
  "STAGING_LEARNER_A_EMAIL",
  "STAGING_LEARNER_A_PASSWORD",
  "STAGING_LEARNER_B_EMAIL",
  "STAGING_LEARNER_B_PASSWORD"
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

const api = httpsOrigin(process.env.STAGING_API_URL, "STAGING_API_URL");
const supabase = httpsOrigin(process.env.STAGING_SUPABASE_URL, "STAGING_SUPABASE_URL");
const anonKey = process.env.STAGING_SUPABASE_ANON_KEY;

async function fetchJson(url, init = {}) {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000), ...init });
  let body = null;
  try { body = await response.json(); } catch { /* status assertion reports safe failure */ }
  return { response, body };
}

async function signIn(email, password) {
  const { response, body } = await fetchJson(
    supabase + "/auth/v1/token?grant_type=password",
    {
      method: "POST",
      headers: { apikey: anonKey, "content-type": "application/json" },
      body: JSON.stringify({ email, password })
    }
  );
  if (!response.ok || typeof body?.access_token !== "string") {
    throw new Error("Staging test learner sign-in failed; verify confirmed test accounts and staging Auth configuration.");
  }
  return body.access_token;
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

const runId = crypto.randomUUID();
const markerA = "staging-a-" + runId;
const markerB = "staging-b-" + runId;
let tokenA;
let tokenB;
let primaryError;

try {
  const health = await apiRequest("/healthz");
  assert(health.response.ok && health.body?.ok === true, "Staging health endpoint failed.");

  const anonymous = await apiRequest("/v1/profile");
  assert(anonymous.response.status === 401 && anonymous.body?.error === "unauthorized",
    "Anonymous profile access was not denied.");

  [tokenA, tokenB] = await Promise.all([
    signIn(process.env.STAGING_LEARNER_A_EMAIL, process.env.STAGING_LEARNER_A_PASSWORD),
    signIn(process.env.STAGING_LEARNER_B_EMAIL, process.env.STAGING_LEARNER_B_PASSWORD)
  ]);

  const [profileA, profileB] = await Promise.all([
    apiRequest("/v1/profile", tokenA),
    apiRequest("/v1/profile", tokenB)
  ]);
  assert(profileA.response.ok && typeof profileA.body?.profile?.id === "string",
    "Learner A profile lookup failed; check that the migration created its profile.");
  assert(profileB.response.ok && typeof profileB.body?.profile?.id === "string",
    "Learner B profile lookup failed; check that the migration created its profile.");
  assert(profileA.body.profile.id !== profileB.body.profile.id,
    "Staging acceptance accounts must be two distinct learners.");

  const payloadA = { progress: { staging_acceptance_marker: markerA } };
  const payloadB = { progress: { staging_acceptance_marker: markerB } };
  const [writeA, writeB] = await Promise.all([
    apiRequest("/v1/progress", tokenA, { method: "PUT", body: JSON.stringify(payloadA) }),
    apiRequest("/v1/progress", tokenB, { method: "PUT", body: JSON.stringify(payloadB) })
  ]);
  assert(writeA.response.ok && writeA.body?.saved === true, "Learner A progress write failed.");
  assert(writeB.response.ok && writeB.body?.saved === true, "Learner B progress write failed.");

  const [readA, readB] = await Promise.all([
    apiRequest("/v1/progress", tokenA),
    apiRequest("/v1/progress", tokenB)
  ]);
  assert(readA.response.ok && readA.body?.progress?.staging_acceptance_marker === markerA,
    "Learner A did not read back their own progress.");
  assert(readB.response.ok && readB.body?.progress?.staging_acceptance_marker === markerB,
    "Learner B did not read back their own progress.");
  assert(readA.body.progress.staging_acceptance_marker !== markerB &&
         readB.body.progress.staging_acceptance_marker !== markerA,
    "Cross-learner progress isolation failed.");

  const forged = await apiRequest("/v1/progress", tokenA, {
    method: "PUT",
    body: JSON.stringify({ user_id: profileB.body.profile.id, progress: { forged: true } })
  });
  assert(forged.response.status === 400 && forged.body?.error === "invalid_payload",
    "API accepted a client-supplied learner identity.");

  const targetedRead = await apiRequest("/v1/progress?user_id=" + encodeURIComponent(profileB.body.profile.id), tokenA);
  assert(targetedRead.response.ok &&
         targetedRead.body?.progress?.staging_acceptance_marker === markerA,
    "A learner could retrieve another learner's progress through a target-user query.");

  console.log("Authenticated staging acceptance passed: two distinct learner identities, profile provisioning, owner-scoped progress read/write, cross-learner isolation and identity-forgery rejection.");
} catch (error) {
  primaryError = error;
} finally {
  const cleanupErrors = [];
  for (const token of [tokenA, tokenB]) {
    if (!token) continue;
    try {
      const cleanup = await apiRequest("/v1/progress", token, { method: "DELETE" });
      if (cleanup.response.status !== 204) cleanupErrors.push("A staging test progress cleanup request failed.");
    } catch {
      cleanupErrors.push("A staging test progress cleanup request could not complete.");
    }
  }
  if (primaryError) throw primaryError;
  if (cleanupErrors.length) throw new Error(cleanupErrors.join(" "));
}

console.log("Staging acceptance cleanup passed: test progress records were deleted.");
