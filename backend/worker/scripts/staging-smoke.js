import process from "node:process";
import { assertStagingWorkerOrigin } from "./staging-origin.js";

let base;
try {
  base = assertStagingWorkerOrigin(process.env.STAGING_API_URL || "");
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

