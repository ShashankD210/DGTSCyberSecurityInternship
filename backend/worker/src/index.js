const MAX_BODY_BYTES = 64 * 1024;
const MAX_BEARER_TOKEN_BYTES = 16 * 1024;
const JWKS_TTL_MS = 5 * 60 * 1000;
const UPSTREAM_TIMEOUT_MS = 8000;
const jwksCache = new Map();

function json(body, status, cors = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
      "x-frame-options": "DENY",
      "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
      "cross-origin-opener-policy": "same-origin",
      ...cors
    }
  });
}

function empty(status, cors = {}) {
  return new Response(null, {
    status,
    headers: {
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
      "x-frame-options": "DENY",
      "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
      "cross-origin-opener-policy": "same-origin",
      ...cors
    }
  });
}

function parseOrigins(value) {
  return new Set(String(value || "").split(",").map((v) => v.trim()).filter(Boolean));
}

function corsFor(request, env) {
  const origin = request.headers.get("Origin");
  if (!origin) return {};
  if (!parseOrigins(env.ALLOWED_ORIGINS).has(origin)) return null;
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, PUT, DELETE, OPTIONS",
    "access-control-allow-headers": "Authorization, Content-Type",
    "access-control-max-age": "600",
    "vary": "Origin"
  };
}

function decodePart(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  return new TextDecoder().decode(Uint8Array.from(atob(padded), (c) => c.charCodeAt(0)));
}

function decodeBytes(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

function isUuid(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

async function readResponseTextLimited(response, maxBytes) {
  const declaredLength = Number(response.headers.get("content-length") || 0);
  if (declaredLength > maxBytes || !response.body) throw new Error("JWKS response too large or empty");
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("JWKS response too large");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

async function parseUpstreamJson(response) {
  try {
    return JSON.parse(await readResponseTextLimited(response, 128 * 1024));
  } catch {
    return null;
  }
}

async function loadJwks(url, force = false) {
  const cached = jwksCache.get(url);
  if (!force && cached && cached.expiresAt > Date.now()) return cached.keys;
  const response = await fetch(url, {
    headers: { accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
  });
  if (!response.ok) throw new Error("JWKS endpoint unavailable");
  let body;
  try {
    body = JSON.parse(await readResponseTextLimited(response, 64 * 1024));
  } catch {
    throw new Error("Invalid or oversized JWKS response");
  }
  if (!Array.isArray(body.keys) || body.keys.length > 100 ||
      body.keys.some((key) => !key || typeof key !== "object" || Array.isArray(key) ||
        typeof key.kid !== "string" || key.kid.length < 1 || key.kid.length > 128)) {
    throw new Error("Invalid JWKS response");
  }
  jwksCache.set(url, { keys: body.keys, expiresAt: Date.now() + JWKS_TTL_MS });
  return body.keys;
}

async function verifyJwt(token, env) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  let header;
  let claims;
  try {
    header = JSON.parse(decodePart(parts[0]));
    claims = JSON.parse(decodePart(parts[1]));
  } catch {
    return null;
  }
  if (!header || !claims || (header.typ && header.typ !== "JWT") || header.crit) return null;
  if (!["RS256", "ES256"].includes(header.alg) || typeof header.kid !== "string" || header.kid.length < 1 || header.kid.length > 128) return null;

  const issuer = env.SUPABASE_ISSUER || (env.SUPABASE_URL ? env.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1" : "");
  if (!issuer || claims.iss !== issuer) return null;
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes("authenticated") || claims.role !== "authenticated" || claims.is_anonymous === true) return null;

  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(claims.exp) || claims.exp <= now) return null;
  if (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > now)) return null;
  if (claims.iat !== undefined && (!Number.isFinite(claims.iat) || claims.iat > now + 60)) return null;
  if (!isUuid(claims.sub)) return null;

  const jwksUrl = env.SUPABASE_JWKS_URL || issuer.replace(/\/$/, "") + "/.well-known/jwks.json";
  try {
    let keys = await loadJwks(jwksUrl);
    let jwk = keys.find((key) => key.kid === header.kid && (key.use === undefined || key.use === "sig") &&
      (key.key_ops === undefined || (Array.isArray(key.key_ops) && key.key_ops.includes("verify"))));
    if (!jwk) {
      keys = await loadJwks(jwksUrl, true);
      jwk = keys.find((key) => key.kid === header.kid && (key.use === undefined || key.use === "sig") &&
        (key.key_ops === undefined || (Array.isArray(key.key_ops) && key.key_ops.includes("verify"))));
    }
    if (!jwk || (jwk.alg && jwk.alg !== header.alg)) return null;

    let importAlgorithm;
    let verifyAlgorithm;
    if (header.alg === "RS256" && jwk.kty === "RSA") {
      importAlgorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
      verifyAlgorithm = { name: "RSASSA-PKCS1-v1_5" };
    } else if (header.alg === "ES256" && jwk.kty === "EC" && jwk.crv === "P-256") {
      importAlgorithm = { name: "ECDSA", namedCurve: "P-256" };
      verifyAlgorithm = { name: "ECDSA", hash: "SHA-256" };
    } else {
      return null;
    }
    const key = await crypto.subtle.importKey("jwk", jwk, importAlgorithm, false, ["verify"]);
    const valid = await crypto.subtle.verify(
      verifyAlgorithm,
      key,
      decodeBytes(parts[2]),
      new TextEncoder().encode(parts[0] + "." + parts[1])
    );
    return valid ? claims : null;
  } catch {
    return null;
  }
}

async function readJsonLimited(request) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY_BYTES) throw new Error("BODY_TOO_LARGE");
  if (!request.body) throw new Error("INVALID_JSON");
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new Error("BODY_TOO_LARGE");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new Error("INVALID_JSON");
  }
}

function configReady(env) {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY &&
    (env.SUPABASE_ISSUER || env.SUPABASE_URL) && env.ALLOWED_ORIGINS &&
    env.API_RATE_LIMITER && typeof env.API_RATE_LIMITER.limit === "function");
}

async function supabaseRequest(env, token, path, init = {}) {
  const base = env.SUPABASE_URL.replace(/\/$/, "");
  try {
    return await fetch(base + "/rest/v1/" + path, {
      ...init,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      redirect: "error",
      headers: {
        apikey: env.SUPABASE_ANON_KEY,
        authorization: "Bearer " + token,
        accept: "application/json",
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...(init.headers || {})
      }
    });
  } catch {
    // Treat network-level provider failures like other upstream failures.
    // Route handlers translate this response to a stable, sanitized 502.
    return new Response(null, { status: 502 });
  }
}

// Version 1 is an envelope so future progress migrations can be explicit.
// Bound structure as well as bytes: a small JSON document can still be deeply nested
// or contain pathological arrays/objects that are expensive for downstream clients.
function isProgressEnvelope(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      Object.keys(value).length !== 2 ||
      value.schema_version !== 1 ||
      !value.data || typeof value.data !== "object" || Array.isArray(value.data)) return false;

  const pending = [{ value: value.data, depth: 0 }];
  let nodes = 0;
  while (pending.length) {
    const current = pending.pop();
    nodes += 1;
    if (nodes > 5000 || current.depth > 12) return false;
    const item = current.value;
    if (item === null || typeof item === "boolean") continue;
    if (typeof item === "string") {
      if (item.length > 16384) return false;
      continue;
    }
    if (typeof item === "number") {
      if (!Number.isFinite(item)) return false;
      continue;
    }
    if (Array.isArray(item)) {
      if (item.length > 1000) return false;
      for (const child of item) pending.push({ value: child, depth: current.depth + 1 });
      continue;
    }
    if (typeof item === "object") {
      const entries = Object.entries(item);
      if (entries.length > 200) return false;
      for (const [key, child] of entries) {
        if (!key || key.length > 128 || ["__proto__", "prototype", "constructor"].includes(key)) return false;
        pending.push({ value: child, depth: current.depth + 1 });
      }
      continue;
    }
    return false;
  }
  return true;
}

async function handleAuthed(request, env, cors) {
  if (!configReady(env)) return json({ error: "service_not_configured" }, 503, cors);
  const authorization = request.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+([A-Za-z0-9_.-]+)$/i);
  if (!match) return json({ error: "unauthorized" }, 401, cors);
  const claims = await verifyJwt(match[1], env);
  if (!claims) return json({ error: "unauthorized" }, 401, cors);

  if (env.API_RATE_LIMITER && typeof env.API_RATE_LIMITER.limit === "function") {
    try {
      const result = await env.API_RATE_LIMITER.limit({ key: claims.sub });
      if (!result.success) return json({ error: "rate_limited" }, 429, { ...cors, "retry-after": "60" });
    } catch {
      // A configured limiter must fail closed without exposing provider details.
      return json({ error: "service_temporarily_unavailable" }, 503, cors);
    }
  }

  const url = new URL(request.url);
  const token = match[1];

  if (url.pathname === "/v1/profile" && request.method === "GET") {
    const response = await supabaseRequest(env, token,
      "profiles?select=id,display_name,created_at&id=eq." + encodeURIComponent(claims.sub) + "&limit=1");
    if (!response.ok) return json({ error: "upstream_request_failed" }, response.status === 401 ? 401 : 502, cors);
    const rows = await parseUpstreamJson(response);
    if (!Array.isArray(rows)) return json({ error: "upstream_request_failed" }, 502, cors);
    if (!rows[0]) return json({ error: "profile_not_found" }, 404, cors);
    return json({ profile: rows[0] }, 200, cors);
  }

  if (url.pathname === "/v1/progress" && request.method === "GET") {
    const response = await supabaseRequest(env, token,
      "learner_progress?select=progress,updated_at&user_id=eq." + encodeURIComponent(claims.sub) + "&limit=1");
    if (!response.ok) return json({ error: "upstream_request_failed" }, response.status === 401 ? 401 : 502, cors);
    const rows = await parseUpstreamJson(response);
    if (!Array.isArray(rows)) return json({ error: "upstream_request_failed" }, 502, cors);
    return json({ progress: rows[0] ? rows[0].progress : null,
      updated_at: rows[0] ? rows[0].updated_at : null }, 200, cors);
  }

  if (url.pathname === "/v1/progress" && request.method === "PUT") {
    const contentType = request.headers.get("Content-Type") || "";
    if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
      return json({ error: "unsupported_media_type" }, 415, cors);
    }
    let body;
    try {
      body = await readJsonLimited(request);
    } catch (error) {
      return json({ error: error.message === "BODY_TOO_LARGE" ? "payload_too_large" : "invalid_json" },
        error.message === "BODY_TOO_LARGE" ? 413 : 400, cors);
    }
    if (!body || typeof body !== "object" || Array.isArray(body) ||
        Object.keys(body).length !== 1 || !Object.prototype.hasOwnProperty.call(body, "progress") ||
        !isProgressEnvelope(body.progress)) {
      return json({ error: "invalid_payload" }, 400, cors);
    }
    if (new TextEncoder().encode(JSON.stringify(body.progress)).byteLength > MAX_BODY_BYTES - 1024) {
      return json({ error: "payload_too_large" }, 413, cors);
    }
    const response = await supabaseRequest(env, token, "learner_progress?on_conflict=user_id", {
      method: "POST",
      headers: { prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify({ user_id: claims.sub, progress: body.progress })
    });
    if (!response.ok) return json({ error: "upstream_request_failed" }, response.status === 401 ? 401 : 502, cors);
    const rows = await parseUpstreamJson(response);
    if (!Array.isArray(rows)) return json({ error: "upstream_request_failed" }, 502, cors);
    return json({ saved: true, updated_at: rows[0] ? rows[0].updated_at : null }, 200, cors);
  }

  if (url.pathname === "/v1/progress" && request.method === "DELETE") {
    const response = await supabaseRequest(env, token,
      "learner_progress?user_id=eq." + encodeURIComponent(claims.sub), { method: "DELETE", headers: { prefer: "return=minimal" } });
    if (!response.ok) return json({ error: "upstream_request_failed" }, response.status === 401 ? 401 : 502, cors);
    return empty(204, cors);
  }

  return json({ error: "not_found" }, 404, cors);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/healthz" && request.method === "GET") {
      return json({ ok: true, service: "cyber-internship-api", version: "v1" }, 200);
    }
    const cors = corsFor(request, env);
    if (cors === null) return json({ error: "origin_not_allowed" }, 403);
    if (request.method === "OPTIONS") {
      if (!request.headers.get("Origin")) return empty(204);
      return empty(204, cors);
    }
    if (url.pathname.startsWith("/v1/")) {
      if (!["GET", "PUT", "DELETE"].includes(request.method)) return json({ error: "method_not_allowed" }, 405, { ...cors, "allow": "GET, PUT, DELETE, OPTIONS" });
      return handleAuthed(request, env, cors);
    }
    return json({ error: "not_found" }, 404, cors);
  }
};
