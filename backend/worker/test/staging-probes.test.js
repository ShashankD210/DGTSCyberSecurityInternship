import test from "node:test";
import assert from "node:assert/strict";
import { runStagingSmoke } from "../scripts/staging-probes.js";

const origin = "https://cyber-internship-api-staging.account-123.workers.dev";

function response(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" }
  });
}

test("staging smoke probes health and anonymous profile denial", async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    if (url.endsWith("/healthz")) {
      return response(200, { ok: true, service: "cyber-internship-api", version: "v1" });
    }
    return response(401, { error: "unauthorized" });
  };
  const result = await runStagingSmoke({ apiUrl: origin, fetchImpl });
  assert.deepEqual(result, { health: "passed", anonymousAccess: "denied" });
  assert.deepEqual(calls.map((call) => call.url), [origin + "/healthz", origin + "/v1/profile"]);
  assert.ok(calls.every((call) => call.init.redirect === "error"));
});

test("staging smoke fails when health endpoint is unavailable", async () => {
  await assert.rejects(
    runStagingSmoke({ apiUrl: origin, fetchImpl: async () => response(503, { error: "unavailable" }) }),
    /health check failed/
  );
});

test("staging smoke fails when health response identifies the wrong service", async () => {
  await assert.rejects(
    runStagingSmoke({ apiUrl: origin, fetchImpl: async () => response(200, { ok: true, service: "other", version: "v1" }) }),
    /health check failed/
  );
});

test("staging smoke fails if anonymous profile access is not denied", async () => {
  await assert.rejects(
    runStagingSmoke({
      apiUrl: origin,
      fetchImpl: async (url) => url.endsWith("/healthz")
        ? response(200, { ok: true, service: "cyber-internship-api", version: "v1" })
        : response(200, { profile: { id: "unexpected" } })
    }),
    /did not deny anonymous profile access/
  );
});

test("staging smoke rejects a production origin before making requests", async () => {
  let called = false;
  await assert.rejects(
    runStagingSmoke({ apiUrl: "https://cyber-internship-api.account-123.workers.dev", fetchImpl: async () => { called = true; } }),
    /dedicated cyber-internship-api-staging/
  );
  assert.equal(called, false);
});
