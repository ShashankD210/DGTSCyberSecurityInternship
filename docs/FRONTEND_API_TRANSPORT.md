# Frontend authenticated API transport foundation

**Status:** Implemented and tested as an isolated, dormant transport module. Managed authentication and cloud sync are not enabled.

## Purpose

The file current-v1.1.0/cyber-internship-app/assets/api-client.js provides a small browser transport for the existing Worker API. It is intentionally not loaded by the application shell and is not connected to the browser-local demo login. This prevents a false claim that local usernames or client-side roles are trusted identities.

## Security properties

- Starts disabled. configure() requires an explicit HTTPS API origin and a caller-supplied access-token getter.
- The token is requested just-in-time and held only in a transient local variable; this module does not write tokens to localStorage, sessionStorage, IndexedDB, cookies or logs.
- Sends a bearer token only; browser cookies are omitted.
- Uses no-store caching, redirect rejection, CORS mode and a 10-second abort timeout.
- Rejects missing or oversized bearer tokens before making a request.
- Reads response bodies as a stream and cancels once the 128 KiB response limit is exceeded.
- Converts API error responses to stable error codes and HTTP status without propagating provider response details.
- Exposes only fixed profile/progress routes; callers cannot supply a target learner ID.
- Progress writes require the version 1 schema_version/data envelope.
- disable() clears the configured origin and token getter reference.

## API contract

The integration calls configure({ baseUrl: 'https://approved-worker-api-origin', getAccessToken: managedAuthClient.getSessionAccessToken }), then getProfile(), getProgress(), saveProgress({ schema_version: 1, data: ... }), deleteProgress(), and disable().

This is an integration contract, not runnable configuration. Do not substitute browser-local demo identity or user-editable metadata for the managed-auth token getter.

## Activation prerequisites

1. Owner provisions an isolated Supabase staging project and Cloudflare Worker staging environment.
2. Select and pin a supported Supabase browser SDK version; implement verified signup/login, logout, recovery, refresh and session expiry.
3. Configure exact Auth redirect URLs and the approved Worker API origin.
4. Update both the HTTP CSP meta policy and Cloudflare Pages _headers connect-src directives to permit only the approved API origin. Current production/static-demo CSP intentionally denies outbound connections.
5. Load this module only after the CSP and managed-auth SDK integration are reviewed.
6. Implement explicit opt-in before the first cloud progress transfer; keep journal/reflection/capstone content local-only unless separately approved.
7. Pass the staging two-learner acceptance matrix, including cross-user denial, token expiry/revocation, deletion and restoration checks.
8. Obtain explicit owner approval before enabling shared learner data or deploying staging/production.

## Verification

The isolated test suite is tests/api-client.test.js and is included in npm run test:all. It covers disabled-by-default behavior, HTTPS origin validation, ephemeral bearer-token use, no-cookie/no-store/redirect policy, missing/oversized tokens, versioned progress payloads, sanitized errors, streamed response size limits, malformed JSON and disabling the integration.

Passing unit tests do not prove a real Supabase session, CORS, CSP, Worker deployment or staging data lifecycle. Those require the provisioned staging environment.
