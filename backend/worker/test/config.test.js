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

test("rejects issuer values outside the Supabase auth issuer path", () => {
  const result = validateConfig({ ...valid, SUPABASE_ISSUER: "https://project-ref.supabase.co/other" });
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /must end with \/auth\/v1/);
});
