import { assertStagingWorkerOrigin } from "./staging-origin.js";

async function readJson(response) {
  try { return await response.json(); } catch { return null; }
}

export async function runStagingSmoke({ apiUrl, fetchImpl = fetch }) {
  const origin = assertStagingWorkerOrigin(apiUrl);
  const healthResponse = await fetchImpl(origin + "/healthz", {
    method: "GET",
    headers: { accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(10000)
  });
  const healthBody = await readJson(healthResponse);
  if (!healthResponse.ok || healthBody?.ok !== true ||
      healthBody?.service !== "cyber-internship-api" || healthBody?.version !== "v1") {
    throw new Error("Staging Worker health check failed.");
  }

  const anonymousResponse = await fetchImpl(origin + "/v1/profile", {
    method: "GET",
    headers: { accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(10000)
  });
  const anonymousBody = await readJson(anonymousResponse);
  if (anonymousResponse.status !== 401 || anonymousBody?.error !== "unauthorized") {
    throw new Error("Staging Worker did not deny anonymous profile access.");
  }

  return { health: "passed", anonymousAccess: "denied" };
}
