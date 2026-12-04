import process from "node:process";

const base = String(process.env.STAGING_API_URL || "").replace(/\/$/, "");
if (!base) {
  console.error("STAGING_API_URL is required.");
  process.exit(1);
}

let parsed;
try {
  parsed = new URL(base);
} catch {
  console.error("STAGING_API_URL must be a valid absolute URL.");
  process.exit(1);
}
if (parsed.protocol !== "https:" || parsed.pathname !== "/" || parsed.search || parsed.hash) {
  console.error("STAGING_API_URL must be an HTTPS origin without a path, query or fragment.");
  process.exit(1);
}

async function request(path, init) {
  return fetch(base + path, { redirect: "error", ...init });
}

const health = await request("/healthz");
if (!health.ok) throw new Error("Staging health check returned HTTP " + health.status);
const payload = await health.json();
if (payload.ok !== true || payload.service !== "cyber-internship-api" || payload.version !== "v1") {
  throw new Error("Staging health response did not match the expected service identity.");
}
if (health.headers.get("cache-control") !== "no-store") {
  throw new Error("Staging health response is missing cache-control: no-store.");
}

const anonymous = await request("/v1/profile");
if (anonymous.status !== 401) {
  throw new Error("Anonymous profile request must return HTTP 401; received " + anonymous.status + ".");
}
const error = await anonymous.json();
if (error.error !== "unauthorized") {
  throw new Error("Anonymous profile request returned an unexpected error shape.");
}

console.log("Staging smoke checks passed: HTTPS origin, health identity, no-store header and anonymous API denial.");
