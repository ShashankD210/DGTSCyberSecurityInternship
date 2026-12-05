import test from "node:test";
import assert from "node:assert/strict";
import { assertStagingWorkerOrigin } from "../scripts/staging-origin.js";

test("accepts the dedicated HTTPS staging Worker hostname", () => {
  assert.equal(
    assertStagingWorkerOrigin("https://cyber-internship-api-staging.account-123.workers.dev"),
    "https://cyber-internship-api-staging.account-123.workers.dev"
  );
});

test("rejects production Worker hostname", () => {
  assert.throws(
    () => assertStagingWorkerOrigin("https://cyber-internship-api.account-123.workers.dev"),
    /dedicated cyber-internship-api-staging/
  );
});

test("rejects unrelated HTTPS hosts and custom domains until explicitly allowlisted", () => {
  assert.throws(
    () => assertStagingWorkerOrigin("https://api.example.com"),
    /dedicated cyber-internship-api-staging/
  );
});

test("rejects insecure, path-based and credential-bearing URLs", () => {
  for (const value of [
    "http://cyber-internship-api-staging.account-123.workers.dev",
    "https://cyber-internship-api-staging.account-123.workers.dev/v1",
    "https://user:pass@cyber-internship-api-staging.account-123.workers.dev",
    "https://cyber-internship-api-staging.account-123.workers.dev:8443"
  ]) {
    assert.throws(() => assertStagingWorkerOrigin(value));
  }
});
