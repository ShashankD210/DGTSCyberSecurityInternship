import process from "node:process";
import { runStagingSmoke } from "./staging-probes.js";

try {
  await runStagingSmoke({ apiUrl: process.env.STAGING_API_URL || "" });
  console.log("Staging Worker smoke checks passed: health endpoint is healthy and anonymous profile access is denied.");
} catch (error) {
  console.error(error instanceof Error ? error.message : "Staging Worker smoke checks failed.");
  process.exitCode = 1;
}
