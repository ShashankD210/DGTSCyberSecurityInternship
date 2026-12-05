# Application and backend test strategy

Applies to the static frontend, Cloudflare Worker API, Supabase PostgreSQL schema, CI/CD and deployment artifacts. This is a test plan; execution status must be recorded per commit and environment.

## 1. Test principles
- Test security boundaries directly, not only UI visibility.
- Prefer negative authorization tests and fail-closed assertions.
- Use synthetic test identities and data only.
- Never run destructive migration or deletion tests against production.
- Run deterministic tests in CI; use isolated staging for provider-specific behavior.
- Keep production smoke tests read-only unless an approved synthetic test account and cleanup plan exist.
- Record commit SHA, workflow URL, environment, timestamp, result and sanitized evidence.
- A passing unit test does not prove a live deployment or external service configuration.

## 2. Test layers

| Layer | Target | Required checks |
|---|---|---|
| Static analysis | JS/HTML/CSS/config | Syntax, HTML structure, lint/static checks, unsafe patterns |
| Unit | App utilities and Worker | Validation, parsing, state transitions, error handling |
| Browser regression | Public pages and learner workflows | Routes, navigation, tracker, import/export, offline |
| Accessibility | Primary routes and interactions | axe-core, keyboard-only, focus, labels, contrast, reduced motion |
| API security | Worker | JWT, issuer/audience, JWKS, CORS, methods, payload limits, rate limit, upstream failures |
| Database security | PostgreSQL/Supabase | RLS, grants, roles, mentor assignment, audit, deletion |
| Integration | Worker with Supabase | Real staging tokens, ownership, provider errors, key rotation |
| Artifact | Pages build | Required/excluded files, headers, redirects, manifest and service worker |
| Deployment | Cloudflare staging | Deployed SHA, HTTPS, routes, headers, API health and rollback |
| Operations | Provider and organization | Backup/restore, monitoring, incident exercise, credential rotation |

## 3. Frontend test cases

| ID | Scenario | Expected result |
|---|---|---|
| FE-01 | Load landing, login and app routes | Correct page loads without console errors |
| FE-02 | Anonymous access to public curriculum | Public learning content remains accessible |
| FE-03 | Browser-local demo mode | Clearly identified as demo; no claim of managed identity |
| FE-04 | Modify local role/session storage | No protected server data or privileged action is granted |
| FE-05 | Save/restore learner progress locally | Valid data restores; malformed/oversized input rejected |
| FE-06 | Export learner data | Export is local, user initiated and clearly labelled |
| FE-07 | Offline after first visit | Public cached content works; private API responses are not cached |
| FE-08 | Keyboard-only navigation | All interactive controls reachable and usable |
| FE-09 | Screen-reader labels/focus | Names, roles, states and focus order are understandable |
| FE-10 | Narrow mobile viewport | No clipped content or unusable controls |
| FE-11 | Malicious text in user/content fields | Rendered as text; no script execution |
| FE-12 | Build hosted and Pages artifacts | Reproducible artifacts contain only approved files |

## 4. Worker API test cases

| ID | Scenario | Expected result |
|---|---|---|
| API-01 | Missing bearer token | 401; no upstream data access |
| API-02 | Malformed token | 401 |
| API-03 | Invalid signature | 401 |
| API-04 | Expired or not-yet-valid token | 401 |
| API-05 | Wrong issuer or audience | 401 |
| API-06 | Unsupported algorithm or missing key ID | 401 |
| API-07 | Anonymous identity | 401 |
| API-08 | JWKS key rotation | Refresh keys safely and accept only valid signature |
| API-09 | Unknown/blocked origin | Denied; no permissive CORS headers |
| API-10 | Valid preflight | Only required methods/headers and exact origin returned |
| API-11 | Unsupported HTTP method | 405 |
| API-12 | Invalid JSON or wrong content type | 400; no upstream mutation |
| API-13 | Oversized/deep/pathological payload | 413/400; bounded CPU and memory |
| API-14 | Prototype-sensitive keys | Rejected |
| API-15 | Rate limit exceeded | 429; no upstream call |
| API-16 | Rate limiter unavailable | Fail closed with sanitized 503 |
| API-17 | Supabase network/provider error | Sanitized 502/503; no secret leakage |
| API-18 | Learner progress PUT/GET/DELETE | Only authenticated subject's record affected |
| API-19 | Missing service configuration | 503; no insecure fallback |
| API-20 | Cache/security headers on all responses | No-store on private responses; consistent headers |

## 5. Database authorization matrix

Use synthetic principals: anonymous; Learner A; Learner B; assigned mentor; unassigned mentor; administrator with required MFA assurance; administrator without required MFA assurance.

| Operation | Anonymous | Learner A | Learner B | Assigned mentor | Unassigned mentor | Admin with MFA |
|---|---|---|---|---|---|---|
| Read own profile | Deny | Allow A | Allow B | Own profile only | Own profile only | Explicit policy |
| Read A progress | Deny | Allow | Deny | Allow if assignment active | Deny | Explicit policy |
| Write A progress | Deny | Allow A only | Deny | Deny unless explicitly required | Deny | No implicit bypass |
| Delete A progress | Deny | Owner policy only | Deny | Deny | Deny | Explicit audited workflow only |
| Grant privileged role | Deny | Deny | Deny | Deny | Deny | Trusted admin workflow only |
| Read audit metadata | Deny | Deny | Deny | Deny | Deny | Explicit least-privilege policy |

Test both SQL role/JWT context and direct API access. Include cross-learner access, role self-escalation, forged user IDs, revoked mentor assignment, MFA assurance and audit integrity.

### JWKS and upstream trust-boundary tests
- Reject JWKS responses larger than 64 KiB and key sets larger than 100 entries.
- Reject malformed JWK metadata, signing-only key operations and non-signature key usage.
- Reject JWKS and Supabase REST redirects rather than following them.
- Verify JWKS response processing is bounded and upstream requests retain the 8-second abort timeout.
- Verify a malformed or oversized upstream JSON response is mapped to a stable sanitized gateway error (follow-up test coverage).

### Additional Worker API boundary tests
- Reject bearer tokens larger than 16 KiB before JWKS lookup.
- Reject progress PUT requests without application/json media type (415).
- Return an Allow header with the supported methods for 405 responses.
- Verify no-store and baseline browser security headers on 204/OPTIONS responses.

## 6. CI/CD and supply-chain tests
- Confirm workflow permissions are least privilege.
- Confirm actions are pinned to full commit SHAs.
- Confirm PR code cannot access production secrets.
- Confirm production deploy runs only from protected main.
- Confirm staging and production secrets/environments are separate.
- Confirm failed tests prevent artifact promotion/deployment.
- Confirm SBOM generation and release provenance.
- Confirm artifact excludes tests, internal docs, build scripts and package manifests.
- Confirm rollback identifies a known-good artifact and commit.

## 7. Staging acceptance checklist
- [ ] Staging project and region confirmed by owner.
- [ ] Staging secrets stored in GitHub staging environment; no secret values printed.
- [ ] Migration preflight and backup completed.
- [ ] Migration applied and schema verification passes.
- [ ] RLS matrix passes with separate synthetic accounts.
- [ ] Worker deployed and /healthz returns expected service/version.
- [ ] Anonymous protected API requests are denied.
- [ ] Authenticated profile/progress operations are owner-scoped.
- [ ] Cross-user and role-escalation attempts are denied.
- [ ] Rate limiting and provider outage behavior are tested.
- [ ] Frontend integration and consent behavior are tested.
- [ ] Accessibility, browser, mobile and offline suites pass.
- [ ] Security headers and CSP verified on actual HTTP responses.
- [ ] Monitoring, backup/restore and rollback rehearsed.
- [ ] Redacted evidence is attached to staging release record.

## 8. Production acceptance checklist
- [ ] All staging gates passed and evidence reviewed.
- [ ] Security and privacy reviewers approve.
- [ ] Production database backup and migration plan approved.
- [ ] Production credentials are distinct from staging and least privilege.
- [ ] Main branch protection and required checks are active.
- [ ] Production environment reviewers/branch restrictions are active.
- [ ] Exact approved commit SHA is identified.
- [ ] Explicit owner approval to merge and deploy is recorded.
- [ ] Deployment and live smoke tests pass.
- [ ] Monitoring and incident contacts are ready.
- [ ] Rollback to last known-good release is available.
- [ ] Real accounts/cloud sync remain disabled unless separately approved.

## 9. Evidence record template

| Field | Value |
|---|---|
| Test suite / case IDs | |
| Commit SHA | |
| Branch / PR | |
| Workflow URL | |
| Environment | Local / CI / staging / production |
| Execution date (UTC) | |
| Result | Pass / Fail / Blocked / Not run |
| Failure details | Sanitized; no credentials or personal data |
| Remediation PR | |
| Reviewer / approval | |

## 10. Reporting rules
- Passed: test executed and all assertions passed.
- Failed: test executed and one or more assertions failed.
- Blocked: test could not run because an external dependency or approved environment was unavailable.
- Not run: no execution evidence exists.
- Not applicable: explain why it does not apply.

Never label a blocked, skipped or not-run test as passed. Never describe CI success as proof of production deployment or compliance certification.


## Implemented Worker regression coverage — 5 December 2026

The Worker suite currently contains 49 passing Node tests in backend workflow run 47480049853 (commit dd1af1933621933ff1391c1fb30b357a99cb5974). In addition to JWT, CORS, ownership, rate-limit and payload validation, tests cover bounded JWKS response bodies and key counts, JWK signature-use/key-operation validation, JWKS and Supabase redirect rejection, upstream timeout signals, malformed/oversized Supabase JSON responses and sanitized gateway errors. This is CI unit-test evidence; live provider behavior remains a staging acceptance test.


## Frontend API transport security tests — 5 December 2026

The application full test suite now includes tests/api-client.test.js for the isolated browser API transport. Coverage includes disabled-by-default state, HTTPS-only origin validation, ephemeral access-token getter behavior, no-cookie/no-store/redirect request policy, missing and oversized bearer tokens, versioned progress envelopes, stable sanitized API errors, streamed 128 KiB response-body limits, malformed JSON handling and explicit disable behavior. The module is deliberately not loaded by the app shell until managed authentication, exact API origin/CSP configuration and cloud-sync consent are implemented. These tests do not claim live Supabase Auth or Worker integration.
