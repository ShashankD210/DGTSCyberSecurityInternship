export function assertStagingWorkerOrigin(value) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("STAGING_API_URL must be a valid absolute URL.");
  }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password ||
      parsed.pathname !== "/" || parsed.search || parsed.hash || parsed.port) {
    throw new Error("STAGING_API_URL must be an HTTPS origin without credentials, path, query or fragment.");
  }
  // The current deployment target is the dedicated workers.dev environment.
  // Custom domains require an explicit reviewed allowlist change, never a
  // generic HTTPS URL that could accidentally target production.
  if (!/^cyber-internship-api-staging\.[a-z0-9-]+\.workers\.dev$/i.test(parsed.hostname)) {
    throw new Error("STAGING_API_URL must target the dedicated cyber-internship-api-staging workers.dev hostname.");
  }
  return parsed.origin;
}
