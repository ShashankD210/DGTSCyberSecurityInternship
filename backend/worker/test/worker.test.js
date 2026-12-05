import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import worker from "../src/index.js";

const userId = "4c0a2c38-8e7f-4b4c-8e8f-7e5f2a6c9d10";
const issuer = "https://project.example.supabase.co/auth/v1";
const origin = "https://app.example.test";
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test-key", alg: "RS256", use: "sig" };
const b64url = (value) => Buffer.from(value).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const claims = { iss: issuer, aud: "authenticated", sub: userId, exp: now + 600, iat: now, role: "authenticated" };
function tokenFor(overrides = {}) {
  return tokenWithKey({ alg: "RS256", typ: "JWT", kid: "test-key" }, privateKey, overrides);
}
function tokenWithKey(header, key, overrides = {}) {
  const unsigned = [
    b64url(JSON.stringify(header)),
    b64url(JSON.stringify({ ...claims, ...overrides }))
  ].join(".");
  return unsigned + "." + sign("RSA-SHA256", Buffer.from(unsigned), key).toString("base64url");
}
const signedToken = tokenFor();

const originalFetch = globalThis.fetch;
let upstreamCalls = [];
before(() => {
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === issuer + "/.well-known/jwks.json") {
      return Response.json({ keys: [jwk] });
    }
    upstreamCalls.push({ url: String(url), init });
    if (String(url).includes("/profiles?")) return Response.json([{ id: userId, display_name: "Learner", created_at: "2026-01-01T00:00:00Z" }]);
    if (String(url).includes("/learner_progress?") && init.method === "POST") return Response.json([{ updated_at: "2026-01-01T00:00:00Z" }]);
    if (String(url).includes("/learner_progress?") && init.method === "DELETE") return new Response(null, { status: 204 });
    if (String(url).includes("/learner_progress?")) return Response.json([]);
    return Response.json({ message: "not found" }, { status: 404 });
  };
  upstreamCalls = [];
});
after(() => { globalThis.fetch = originalFetch; });

const env = {
  SUPABASE_URL: "https://project.example.supabase.co",
  SUPABASE_ISSUER: issuer,
  SUPABASE_ANON_KEY: "test-public-key",
  ALLOWED_ORIGINS: origin,
  API_RATE_LIMITER: { limit: async () => ({ success: true }) }
};
const request = (path, method = "GET", authorization = "Bearer " + signedToken, body) =>
  new Request("https://api.example.test" + path, {
    method,
    headers: { Origin: origin, ...(authorization ? { Authorization: authorization } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });

test("health endpoint does not disclose provider configuration", async () => {
  const response = await worker.fetch(new Request("https://api.example.test/healthz"), {});
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, service: "cyber-internship-api", version: "v1" });
});

test("rejects an unapproved browser origin", async () => {
  const response = await worker.fetch(new Request("https://api.example.test/v1/profile", {
    headers: { Origin: "https://attacker.example", Authorization: "Bearer " + signedToken }
  }), env);
  assert.equal(response.status, 403);
});

test("answers approved CORS preflight without credentialed wildcard access", async () => {
  const response = await worker.fetch(new Request("https://api.example.test/v1/progress", {
    method: "OPTIONS", headers: { Origin: origin, "Access-Control-Request-Method": "PUT" }
  }), env);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), origin);
  assert.equal(response.headers.get("access-control-allow-credentials"), null);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
});

test("protected routes reject missing and invalid bearer tokens", async () => {
  const missing = await worker.fetch(request("/v1/profile", "GET", null), env);
  const invalid = await worker.fetch(request("/v1/profile", "GET", "Bearer not-a-jwt"), env);
  assert.equal(missing.status, 401);
  assert.equal(invalid.status, 401);
});

test("rejects expired, wrong-issuer and wrong-audience JWTs", async () => {
  for (const invalid of [
    tokenFor({ exp: now - 1 }),
    tokenFor({ iss: "https://attacker.example/auth/v1" }),
    tokenFor({ aud: "admin" }),
    tokenFor({ role: "service_role" }),
    tokenFor({ is_anonymous: true })
  ]) {
    const response = await worker.fetch(request("/v1/profile", "GET", "Bearer " + invalid), env);
    assert.equal(response.status, 401);
  }
});


test("protected routes fail closed when the rate-limiter binding is missing or invalid", async () => {
  for (const limiter of [undefined, {}, { limit: true }]) {
    const unconfigured = { ...env, API_RATE_LIMITER: limiter };
    const response = await worker.fetch(request("/v1/profile"), unconfigured);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "service_not_configured" });
  }
});

test("protected routes fail closed when provider configuration is absent", async () => {
  const response = await worker.fetch(request("/v1/profile"), { ALLOWED_ORIGINS: origin });
  assert.equal(response.status, 503);
});

test("profile endpoint derives identity from verified token and returns minimal fields", async () => {
  const response = await worker.fetch(request("/v1/profile"), env);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.profile.id, userId);
  assert.equal(body.profile.display_name, "Learner");
  assert.match(upstreamCalls.at(-1).url, new RegExp("id=eq\\." + userId));
  assert.equal(upstreamCalls.at(-1).init.headers.authorization, "Bearer " + signedToken);
});

test("progress endpoint ignores target-user query parameters and remains scoped to the verified subject", async () => {
  const otherUserId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const response = await worker.fetch(request("/v1/progress?user_id=" + otherUserId), env);
  assert.equal(response.status, 200);
  const upstreamUrl = new URL(upstreamCalls.at(-1).url);
  assert.equal(upstreamUrl.searchParams.get("user_id"), "eq." + userId);
  assert.notEqual(upstreamUrl.searchParams.get("user_id"), "eq." + otherUserId);
});

test("progress endpoint returns an empty result without creating a record", async () => {
  const response = await worker.fetch(request("/v1/progress"), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { progress: null, updated_at: null });
});

test("progress writes derive ownership from verified token", async () => {
  const response = await worker.fetch(request("/v1/progress", "PUT", "Bearer " + signedToken, {
    progress: { schema_version: 1, data: { completed: ["module-1"] } }
  }), env);
  assert.equal(response.status, 200);
  const call = upstreamCalls.at(-1);
  const written = JSON.parse(call.init.body);
  assert.equal(written.user_id, userId);
  assert.deepEqual(written.progress, { schema_version: 1, data: { completed: ["module-1"] } });
  assert.equal(Object.hasOwn(written, "role"), false);
});


test("progress writes require the supported versioned envelope", async () => {
  let deeplyNested = "x";
  for (let depth = 0; depth < 14; depth += 1) deeplyNested = { next: deeplyNested };
  for (const progress of [
    { completed: ["legacy-unversioned"] },
    { schema_version: 2, data: {} },
    { schema_version: 1, data: [] },
    { schema_version: 1, data: { nested: deeplyNested } }
  ]) {
    const response = await worker.fetch(request("/v1/progress", "PUT", "Bearer " + signedToken, { progress }), env);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "invalid_payload" });
  }
});

test("progress writes reject prototype-sensitive keys", async () => {
  const data = JSON.parse('{"__proto__":{"polluted":true}}');
  const response = await worker.fetch(request("/v1/progress", "PUT", "Bearer " + signedToken, {
    progress: { schema_version: 1, data }
  }), env);
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "invalid_payload" });
});

test("progress payloads above the body limit are rejected", async () => {
  const response = await worker.fetch(request("/v1/progress", "PUT", "Bearer " + signedToken, {
    progress: { text: "x".repeat(70 * 1024) }
  }), env);
  assert.equal(response.status, 413);
});

test("progress writes reject role escalation and unexpected request fields", async () => {
  const response = await worker.fetch(request("/v1/progress", "PUT", "Bearer " + signedToken, {
    user_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", role: "admin", progress: { completed: [] }
  }), env);
  assert.equal(response.status, 400);
});

test("progress deletion is scoped to the verified user id", async () => {
  const response = await worker.fetch(request("/v1/progress", "DELETE"), env);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.match(upstreamCalls.at(-1).url, new RegExp("user_id=eq\\." + userId));
});

test("unknown methods are rejected and unknown routes remain unavailable", async () => {
  const response = await worker.fetch(request("/v1/profile", "POST"), env);
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, PUT, DELETE, OPTIONS");
  const unknown = await worker.fetch(request("/v1/admin"), env);
  assert.equal(unknown.status, 404);
});


test("rejects unsupported JWT signing algorithms before contacting the provider", async () => {
  const unsigned = [
    b64url(JSON.stringify({ alg: "HS256", typ: "JWT", kid: "test-key" })),
    b64url(JSON.stringify(claims))
  ].join(".");
  const unsupported = unsigned + "." + sign("RSA-SHA256", Buffer.from(unsigned), privateKey).toString("base64url");
  const response = await worker.fetch(request("/v1/profile", "GET", "Bearer " + unsupported), env);
  assert.equal(response.status, 401);
});

test("rejects malformed JSON bodies with a stable client error", async () => {
  const malformed = new Request("https://api.example.test/v1/progress", {
    method: "PUT",
    headers: { Origin: origin, Authorization: "Bearer " + signedToken, "Content-Type": "application/json" },
    body: "{"
  });
  const response = await worker.fetch(malformed, env);
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "invalid_json" });
});

test("returns 429 when the configured rate limiter rejects a verified subject", async () => {
  const response = await worker.fetch(request("/v1/profile"), {
    ...env,
    API_RATE_LIMITER: { limit: async ({ key }) => ({ success: key !== userId }) }
  });
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "60");
});

test("rate limiter keys are derived from verified subjects and isolate learners", async () => {
  const otherUserId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const seenKeys = [];
  const isolatedEnv = {
    ...env,
    API_RATE_LIMITER: {
      limit: async ({ key }) => {
        seenKeys.push(key);
        return { success: true };
      }
    }
  };
  const [learnerA, learnerB] = await Promise.all([
    worker.fetch(request("/v1/progress"), isolatedEnv),
    worker.fetch(request("/v1/progress", "GET", "Bearer " + tokenFor({ sub: otherUserId })), isolatedEnv)
  ]);
  assert.equal(learnerA.status, 200);
  assert.equal(learnerB.status, 200);
  assert.deepEqual(new Set(seenKeys), new Set([userId, otherUserId]));
  assert.equal(seenKeys.length, 2);

  const callsBeforeInvalidToken = seenKeys.length;
  const invalid = await worker.fetch(request("/v1/profile", "GET", "Bearer not-a-valid-token"), isolatedEnv);
  assert.equal(invalid.status, 401);
  assert.equal(seenKeys.length, callsBeforeInvalidToken);
});

test("maps provider failures to a sanitized gateway error", async () => {
  const activeFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url) === issuer + "/.well-known/jwks.json") return Response.json({ keys: [jwk] });
    return Response.json({ message: "sensitive upstream detail" }, { status: 500 });
  };
  try {
    const response = await worker.fetch(request("/v1/profile"), env);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "upstream_request_failed" });
  } finally {
    globalThis.fetch = activeFetch;
  }
});

test("maps provider network failures to sanitized gateway errors for read, write and delete", async () => {
  const activeFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url) === issuer + "/.well-known/jwks.json") return Response.json({ keys: [jwk] });
    throw new Error("sensitive provider network details");
  };
  try {
    const cases = [
      request("/v1/progress", "GET"),
      request("/v1/progress", "PUT", "Bearer " + signedToken, {
        progress: { schema_version: 1, data: { completed: ["module-1"] } }
      }),
      request("/v1/progress", "DELETE")
    ];
    for (const pending of cases) {
      const response = await worker.fetch(pending, env);
      assert.equal(response.status, 502);
      assert.deepEqual(await response.json(), { error: "upstream_request_failed" });
      assert.equal(response.headers.get("access-control-allow-origin"), origin);
    }
  } finally {
    globalThis.fetch = activeFetch;
  }
});

test("refreshes JWKS when a signing key rotates and the kid is initially unknown", async () => {
  const rotated = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const rotatedJwk = { ...rotated.publicKey.export({ format: "jwk" }), kid: "rotated-key", alg: "RS256", use: "sig" };
  const jwksUrl = "https://rotated-project.example.test/auth/v1/.well-known/jwks.json";
  const rotatedEnv = { ...env, SUPABASE_JWKS_URL: jwksUrl };
  const rotatedToken = tokenWithKey({ alg: "RS256", typ: "JWT", kid: "rotated-key" }, rotated.privateKey);
  const activeFetch = globalThis.fetch;
  let jwksCalls = 0;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === jwksUrl) {
      jwksCalls += 1;
      return Response.json({ keys: jwksCalls === 1 ? [jwk] : [rotatedJwk] });
    }
    return activeFetch(url, init);
  };
  try {
    const response = await worker.fetch(request("/v1/profile", "GET", "Bearer " + rotatedToken), rotatedEnv);
    assert.equal(response.status, 200);
    assert.equal(jwksCalls, 2);
  } finally {
    globalThis.fetch = activeFetch;
  }
});

test("fails closed with a sanitized response when the configured rate limiter throws", async () => {
  const response = await worker.fetch(request("/v1/profile"), {
    ...env,
    API_RATE_LIMITER: {
      limit: async () => { throw new Error("sensitive rate limiter infrastructure details"); }
    }
  });
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: "service_temporarily_unavailable" });
  assert.equal(response.headers.get("access-control-allow-origin"), origin);
});

test("bounds Supabase REST requests with an abort timeout", async () => {
  const response = await worker.fetch(request("/v1/profile"), env);
  assert.equal(response.status, 200);
  const signal = upstreamCalls.at(-1).init.signal;
  assert.ok(signal instanceof AbortSignal);
  assert.equal(signal.aborted, false);
});

test("bounds JWKS key retrieval with an abort timeout", async () => {
  const jwksUrl = "https://timeout-test.example.test/auth/v1/.well-known/jwks.json";
  const timeoutEnv = { ...env, SUPABASE_JWKS_URL: jwksUrl };
  const activeFetch = globalThis.fetch;
  let jwksSignal;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === jwksUrl) {
      jwksSignal = init.signal;
      return Response.json({ keys: [jwk] });
    }
    return activeFetch(url, init);
  };
  try {
    const response = await worker.fetch(request("/v1/profile"), timeoutEnv);
    assert.equal(response.status, 200);
    assert.ok(jwksSignal instanceof AbortSignal);
    assert.equal(jwksSignal.aborted, false);
  } finally {
    globalThis.fetch = activeFetch;
  }
});

test("rejects bearer tokens larger than the configured header budget before JWKS access", async () => {
  const activeFetch = globalThis.fetch;
  let jwksCalls = 0;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === issuer + "/.well-known/jwks.json") jwksCalls += 1;
    return activeFetch(url, init);
  };
  try {
    const oversized = "Bearer " + "a".repeat(16 * 1024 + 1);
    const response = await worker.fetch(request("/v1/profile", "GET", oversized), env);
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { error: "unauthorized" });
    assert.equal(jwksCalls, 0);
  } finally {
    globalThis.fetch = activeFetch;
  }
});

test("requires application/json for progress writes", async () => {
  const pending = new Request("https://api.example.test/v1/progress", {
    method: "PUT",
    headers: { Origin: origin, Authorization: "Bearer " + signedToken, "Content-Type": "text/plain" },
    body: JSON.stringify({ progress: { schema_version: 1, data: {} } })
  });
  const response = await worker.fetch(pending, env);
  assert.equal(response.status, 415);
  assert.deepEqual(await response.json(), { error: "unsupported_media_type" });
});



test("JWKS retrieval rejects redirects and bounds response size", async () => {
  const jwksUrl = "https://jwks-bounds.example.test/auth/v1/.well-known/jwks.json";
  const boundedEnv = { ...env, SUPABASE_JWKS_URL: jwksUrl };
  const activeFetch = globalThis.fetch;
  let observedRedirect;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === jwksUrl) {
      observedRedirect = init.redirect;
      return new Response("x".repeat(64 * 1024 + 1), {
        status: 200,
        headers: { "content-type": "application/json" }
      });
    }
    return activeFetch(url, init);
  };
  try {
    const response = await worker.fetch(request("/v1/profile"), boundedEnv);
    assert.equal(response.status, 401);
    assert.equal(observedRedirect, "error");
  } finally {
    globalThis.fetch = activeFetch;
  }
});

test("JWKS rejects oversized key sets and keys that cannot verify signatures", async () => {
  const oversizedUrl = "https://jwks-count.example.test/auth/v1/.well-known/jwks.json";
  const keyOpsUrl = "https://jwks-keyops.example.test/auth/v1/.well-known/jwks.json";
  const activeFetch = globalThis.fetch;
  const oversizedEnv = { ...env, SUPABASE_JWKS_URL: oversizedUrl };
  const keyOpsEnv = { ...env, SUPABASE_JWKS_URL: keyOpsUrl };
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === oversizedUrl) {
      return Response.json({ keys: Array.from({ length: 101 }, (_, index) => ({ ...jwk, kid: "key-" + index })) });
    }
    if (String(url) === keyOpsUrl) {
      return Response.json({ keys: [{ ...jwk, key_ops: ["sign"] }] });
    }
    return activeFetch(url, init);
  };
  try {
    const oversized = await worker.fetch(request("/v1/profile"), oversizedEnv);
    const invalidUse = await worker.fetch(request("/v1/profile"), keyOpsEnv);
    assert.equal(oversized.status, 401);
    assert.equal(invalidUse.status, 401);
  } finally {
    globalThis.fetch = activeFetch;
  }
});

test("Supabase REST requests reject redirects and retain timeout protection", async () => {
  const activeFetch = globalThis.fetch;
  let restInit;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === issuer + "/.well-known/jwks.json") return Response.json({ keys: [jwk] });
    restInit = init;
    return Response.json([{ id: userId, display_name: "Learner", created_at: "2026-01-01T00:00:00Z" }]);
  };
  try {
    const response = await worker.fetch(request("/v1/profile"), env);
    assert.equal(response.status, 200);
    assert.equal(restInit.redirect, "error");
    assert.ok(restInit.signal instanceof AbortSignal);
  } finally {
    globalThis.fetch = activeFetch;
  }
});


test("malformed and oversized Supabase JSON responses become sanitized gateway errors", async () => {
  const activeFetch = globalThis.fetch;
  const cases = [
    new Response("{invalid-json", { status: 200, headers: { "content-type": "application/json" } }),
    new Response("x".repeat(128 * 1024 + 1), { status: 200, headers: { "content-type": "application/json" } })
  ];
  let index = 0;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url) === issuer + "/.well-known/jwks.json") return Response.json({ keys: [jwk] });
    return cases[index++];
  };
  try {
    for (let attempt = 0; attempt < cases.length; attempt += 1) {
      const response = await worker.fetch(request("/v1/profile"), env);
      assert.equal(response.status, 502);
      assert.deepEqual(await response.json(), { error: "upstream_request_failed" });
    }
  } finally {
    globalThis.fetch = activeFetch;
  }
});
