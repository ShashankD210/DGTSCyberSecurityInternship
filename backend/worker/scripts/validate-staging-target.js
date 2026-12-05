import process from "node:process";
import { assertStagingWorkerOrigin } from "./staging-origin.js";

try {
  assertStagingWorkerOrigin(process.env.STAGING_API_URL || "");
  console.log("Staging API target validation passed.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
