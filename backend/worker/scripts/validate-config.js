import process from "node:process";

const REQUIRED = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "ALLOWED_ORIGINS"];

function isLocalhost(hostname) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

function parseHttpsUrl(value, name, allowLocalhost = false) {
  let parsed;
  try { parsed = new URL(value); } catch { throw new Error(name + " must be a valid absolute URL"); }
  if (parsed.protocol !== "https:" && !(allowLocalhost && parsed.protocol === "http:" && isLocalhost(parsed.hostname))) {
    throw new Error(name + " must use HTTPS (HTTP is allowed only for localhost)");
  }
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error(name + " must not contain credentials, query parameters or fragments");
  }
  return parsed;
}

function jwtRole(value) {
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}

export function validateConfig(env = {}) {
  const errors = [];
  const missing = REQUIRED.filter((name) => !String(env[name] || "").trim());
  if (missing.length) errors.push("Missing required variables: " + missing.join(", "));

  let projectUrl;
  if (env.SUPABASE_URL) {
    try {
      projectUrl = parseHttpsUrl(String(env.SUPABASE_URL).trim(), "SUPABASE_URL");
      if (projectUrl.pathname !== "/" || projectUrl.origin !== String(env.SUPABASE_URL).trim().replace(/\/$/, "")) {
        errors.push("SUPABASE_URL must be the project origin only (no path)");
      }
    } catch (error) { errors.push(error.message); }
  }

  const issuerValue = env.SUPABASE_ISSUER
    ? String(env.SUPABASE_ISSUER).trim()
    : projectUrl ? projectUrl.origin + "/auth/v1" : "";
  let issuerUrl;
  if (issuerValue) {
    try {
      issuerUrl = parseHttpsUrl(issuerValue, "SUPABASE_ISSUER");
      if (issuerUrl.pathname !== "/auth/v1") {
        errors.push("SUPABASE_ISSUER must use the exact /auth/v1 path");
      }
      if (projectUrl && issuerUrl.origin !== projectUrl.origin) {
        errors.push("SUPABASE_ISSUER must use the same origin as SUPABASE_URL");
      }
    } catch (error) { errors.push(error.message); }
  }

  if (env.SUPABASE_JWKS_URL) {
    try {
      const jwksUrl = parseHttpsUrl(String(env.SUPABASE_JWKS_URL).trim(), "SUPABASE_JWKS_URL");
      if (!issuerUrl || jwksUrl.origin !== issuerUrl.origin ||
          jwksUrl.pathname !== issuerUrl.pathname.replace(/\/$/, "") + "/.well-known/jwks.json") {
        errors.push("SUPABASE_JWKS_URL must use the configured issuer origin and its /.well-known/jwks.json endpoint");
      }
    } catch (error) { errors.push(error.message); }
  }

  if (env.SUPABASE_ANON_KEY) {
    const key = String(env.SUPABASE_ANON_KEY).trim();
    if (/service[_-]?role/i.test(key) || jwtRole(key) === "service_role") {
      errors.push("SUPABASE_ANON_KEY must be a publishable/anon key, never a service-role key");
    }
  }

  if (env.ALLOWED_ORIGINS) {
    const values = String(env.ALLOWED_ORIGINS).split(",").map((value) => value.trim()).filter(Boolean);
    if (!values.length) errors.push("ALLOWED_ORIGINS must contain at least one origin");
    const seen = new Set();
    for (const value of values) {
      if (value === "*") {
        errors.push("ALLOWED_ORIGINS must not contain wildcard origins");
        continue;
      }
      try {
        const parsed = parseHttpsUrl(value, "ALLOWED_ORIGINS entry", true);
        if (parsed.origin !== value || parsed.pathname !== "/" || parsed.port && !isLocalhost(parsed.hostname)) {
          errors.push("ALLOWED_ORIGINS entries must be exact origins without paths, queries or fragments");
        }
        if (seen.has(value)) errors.push("ALLOWED_ORIGINS contains a duplicate origin");
        seen.add(value);
      } catch (error) { errors.push(error.message); }
    }
  }

  return { ok: errors.length === 0, errors };
}

if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  const result = validateConfig(process.env);
  if (!result.ok) {
    console.error("Backend staging configuration preflight failed:");
    for (const error of result.errors) console.error("- " + error);
    process.exitCode = 1;
  } else {
    console.log("Backend staging configuration preflight passed. Secret values were not displayed.");
  }
}
