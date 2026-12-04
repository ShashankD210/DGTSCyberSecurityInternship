import test from "node:test";
import assert from "node:assert/strict";
import { validateConfig } from "../scripts/validate-config.js";

const valid = {
  SUPABASE_URL: "https://project-ref.supabase.co",
  SUPABASE_ISSUER: "https://project-ref.supabase.co/auth/v1",
  SUPABASE_ANON_KEY: "sb_publishable_example_public_key",
  ALLOWED_ORIGINS: "https://app.example.com,https://preview.example.com"
};

test("accepts a complete HTTPS staging configuration", () => {
  assert.deepEqual(validateConfig(valid), { ok: true, errors: [] });
});

test("accepts the documented default issuer when SUPABASE_ISSUER is omitted", () => {
  const { SUPABASE_ISSUER, ...withoutIssuer } = valid;
  assert.deepEqual(validateConfig(withoutIssuer), { ok: true, errors: [] });
});

test("reports missing required values without echoing secrets", () => {
  const result = validateConfig({});
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /SUPABASE_URL/);
  assert.match(result.errors.join(" "), /SUPABASE_ANON_KEY/);
});

test("rejects HTTP provider URLs", () => {
  const result = validateConfig({ ...valid, SUPABASE_URL: "http://project-ref.supabase.co" });
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /SUPABASE_URL must use HTTPS/);
});

test("rejects service-role credentials even when supplied in the anon-key field", () => {
  const result = validateConfig({ ...valid, SUPABASE_ANON_KEY: "service_role_secret_value" });
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /never a service-role key/);
});

test("rejects wildcard and path-based CORS origins", () => {
  const wildcard = validateConfig({ ...valid, ALLOWED_ORIGINS: "*" });
  const path = validateConfig({ ...valid, ALLOWED_ORIGINS: "https://app.example.com/path" });
  assert.equal(wildcard.ok, false);
  assert.equal(path.ok, false);
});

test("allows HTTP origins only for local development", () => {
  const result = validateConfig({ ...valid, ALLOWED_ORIGINS: "http://localhost:8080,http://127.0.0.1:8080" });
  assert.equal(result.ok, true);
});

test("rejects issuer values outside the exact Supabase auth issuer path", () => {
  const nested = validateConfig({ ...valid, SUPABASE_ISSUER: "https://project-ref.supabase.co/other/auth/v1" });
  const wrongPath = validateConfig({ ...valid, SUPABASE_ISSUER: "https://project-ref.supabase.co/other" });
  assert.equal(nested.ok, false);
  assert.equal(wrongPath.ok, false);
  assert.match(nested.errors.join(" "), /exact \/auth\/v1 path/);
});

test("rejects an issuer hosted on a different origin from the Supabase project", () => {
  const result = validateConfig({ ...valid, SUPABASE_ISSUER: "https://attacker.example/auth/v1" });
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /same origin as SUPABASE_URL/);
});

test("rejects JWKS endpoints outside the configured issuer origin and path", () => {
  const external = validateConfig({ ...valid, SUPABASE_JWKS_URL: "https://attacker.example/.well-known/jwks.json" });
  const wrongPath = validateConfig({ ...valid, SUPABASE_JWKS_URL: "https://project-ref.supabase.co/keys.json" });
  assert.equal(external.ok, false);
  assert.equal(wrongPath.ok, false);
  assert.match(external.errors.join(" "), /configured issuer origin/);
});
