# Repository implementation roadmap

**Repository:** DGTSCyberSecurityInternship  
**Default branch reviewed:** `main`  
**Baseline commit:** `492ea22749693121f24e3b42499551f57d8967a1`  
**Review date:** 4 December 2026  
**Release posture:** Static educational demonstration; not approved for real learner accounts or shared learner records.

## Executive assessment

The repository has a functioning static HTML/CSS/JavaScript learning application, browser-local progress, a demonstration-only login, and a separate Cloudflare Worker + Supabase Auth/PostgreSQL RLS backend scaffold. The frontend is not connected to the backend. Firebase sync is disabled and Firestore rules deny all access. The SQL migration and Worker tests are source artifacts; they do not prove that a Supabase project has been provisioned, the migration applied, or a Worker deployed.

The highest-risk gap is the boundary between the existing static demo and the proposed production identity/data service. Work must proceed from deterministic local tests to isolated staging, then to frontend integration, and only then to production.

## Current-state inventory

| Area | Current state | Assessment |
|---|---|---|
| Learning UI and curriculum | Static app and repository content | Existing baseline; preserve offline/local functionality |
| Login | Browser-local demo compatibility flow | Not production authentication |
| Learner progress | Browser storage with import/export | Local-only; browser data is user-editable |
| Firebase | Adapter disabled; Firestore deny-all | Correct fail-closed posture; do not enable as shortcut |
| Worker API | JWT verification, profile/progress routes, body limits, CORS allowlist, optional rate-limit binding | Scaffolded; provider integration not live-verified |
| Supabase schema | One baseline migration with roles, ownership RLS and audit trigger | Requires actual staging application and role-boundary tests |
| CI/CD | Pages/browser/security/Worker workflows; actions pinned | Stronger baseline; live deployment still requires account-side setup |
| Privacy/operations | Runbooks and data lifecycle checklist | Governance and evidence still need owner approval |

## Implementation sequence and release gates

### Phase 1 — repository baseline and configuration correctness

- [x] Review current application, backend, migration, security and CI structure.
- [x] Record this roadmap and the production release posture.
- [x] Enforce consistency between Supabase project URL, JWT issuer and optional JWKS endpoint in the configuration preflight.
- [x] Add regression coverage for invalid issuer/JWKS combinations.
- [x] Run backend syntax, Worker/config tests and migration checks in CI (PR #14 backend workflow passed).
- [ ] Complete the remaining Pages validation and CodeQL/dependency workflow checks.

**Exit gate:** The preflight rejects configuration that could validate tokens against a mismatched issuer or key endpoint; all Worker tests pass.

### Phase 2 — backend and database security verification

- [x] Expand automated migration checks into a maintainable test script and run it in CI.
- [x] Add source-level regression checks for RLS policies, grants, role assignment, audit immutability and security-definer function settings.
- [x] Test Worker upstream failures, rate-limit failures, malformed payloads, unsupported JWT algorithms and JWKS key rotation (CI verified in Phase 2 PR #15).
- [x] Add a repeatable pgTAP authorization matrix for anonymous, learner A, learner B, assigned mentor, unassigned mentor and AAL2 administrator; execute it against an isolated PostgreSQL 15 CI service.
- [ ] Execute the same authorization matrix against a provisioned Supabase staging project and record environment-specific evidence.
- [x] Verify progress deletion and audit metadata behavior without logging progress content in the isolated PostgreSQL pgTAP suite.

**Exit gate:** Automated tests and real staging tests prove horizontal and vertical authorization boundaries. Static text checks alone are not sufficient proof of database RLS behavior.

### Phase 3 — isolated staging provisioning

- [ ] Account owner creates a dedicated Supabase staging project.
- [x] Add an isolated Wrangler `staging` environment and a manual, `main`-only GitHub Actions deployment workflow gated by the `staging` environment.
- [x] Add a post-deployment smoke test for HTTPS origin, `/healthz` identity/cache headers and anonymous `/v1/profile` denial.
- [x] Document the exact GitHub environment variables/secrets and the account-owner setup boundary.
- [x] Add a manually confirmed, clean-target-only staging migration workflow with a preflight guard and post-apply RLS/policy/trigger/grant verification; execute the workflow only after the owner configures the staging database secret.
- [x] Strengthen post-apply catalog verification to validate policy/table/command/role mappings, trigger attachment and function targets, role enum values, SECURITY DEFINER search paths, and least-privilege table/column/function grants.
- [ ] Review and apply the migration to staging (external execution pending).
- [ ] Configure email verification, recovery, anti-abuse controls and privileged-user MFA.
- [ ] Create Cloudflare Worker staging environment, exact allowed origins, secrets and a rate-limit binding. Treat the built-in binding as an approximate per-location control; use a Durable Object if a strict global quota is required.
- [x] Add a two-account authenticated staging acceptance script that binds API profile IDs to Supabase Auth user IDs, verifies owner-scoped progress read/write/delete, cross-learner isolation and identity-forgery rejection, then restores pre-existing test-account progress.
- [x] Emit a redacted GitHub Actions job-summary evidence report after authenticated acceptance checks and cleanup succeed; exclude learner identifiers, credentials, tokens and progress content.
- [ ] Deploy and test `/healthz`, authenticated profile and progress API routes against a provisioned staging environment (external execution pending).
- [ ] Record staging environment identifiers and test evidence without committing secrets.

**Exit gate:** Real staging requests pass the full authorization matrix. Repository-side deployment automation is prepared, but it remains dormant until the account owner provisions the staging resources and configures the `staging` GitHub environment. This phase requires account-owner access; repository commits cannot provision external accounts or create secrets.

### Phase 4 — frontend identity integration

- [ ] Select and pin the supported Supabase browser SDK integration approach.
- [ ] Replace demo-only sign-in entry points with managed signup/login/logout and verified recovery flows.
- [ ] Handle session expiry and refresh safely; do not store service-role credentials or trust client role metadata.
- [ ] Keep demo mode clearly separated from authenticated mode.
- [ ] Add browser tests for anonymous, authenticated, expired-session and logout behavior.

**Exit gate:** No protected UI action is treated as authenticated unless a valid provider session exists and the API independently verifies its token.

### Phase 5 — consent-based learner progress synchronization

- [ ] Add explicit opt-in before any progress is sent to the cloud.
- [x] Define a versioned progress schema and payload validation (Worker API v1 envelope, bounded nesting/collections/strings, prototype-key rejection and regression coverage).
- [ ] Implement initial pull, push, conflict handling and offline retry behavior.
- [ ] Keep journals/reflections local-only unless a separate informed choice is approved.
- [x] Implement local learner-data export (copy and dated JSON download) with a 1 MiB restore limit; cloud account deletion and sync revocation remain gated on managed identity/staging.
- [ ] Test cross-user isolation and deletion propagation.

**Exit gate:** Cloud sync is opt-in, owner-scoped, tested, reversible and documented. Do not turn it on by default.

### Phase 6 — operational and privacy readiness

- [ ] Approve privacy notice, purpose, data categories, retention and grievance/contact route.
- [ ] Define backup/restore, recovery objectives and deletion from backups.
- [ ] Complete incident response and credential rotation runbooks.
- [ ] Verify provider region, subprocessors, quotas and cost controls.
- [ ] Complete DPDPA applicability/legal review with qualified counsel; do not represent technical checks as certification.

**Exit gate:** Account owner and qualified reviewers approve operational and privacy controls.

### Phase 7 — production release

- [ ] Provision separate production resources and reviewed secrets.
- [ ] Protect `main`, require PR review and required CI/security checks.
- [ ] Deploy from `main` only; verify deployed commit and live security headers/routes.
- [ ] Run production smoke tests and rollback rehearsal.
- [ ] Enable real accounts and cloud sync only after all preceding gates pass.

**Exit gate:** Recorded deployment, smoke-test, rollback, privacy and security acceptance evidence.

## External dependencies and constraints

The following cannot be completed by source-code changes alone:

- Supabase staging/production project creation, database access and Auth settings.
- Cloudflare account/project/Worker provisioning and deployment credentials.
- GitHub Actions environment secrets and environment protection rules.
- Domain/DNS ownership and live-host acceptance.
- Privacy/legal approval, retention decisions and operational ownership.

Never put provider credentials in Git, pull-request comments, issues or chat. Use the provider's secret manager and GitHub environment secrets.

## Working rules

1. Implement one coherent work package at a time.
2. Work on a feature branch; open a PR to `main`.
3. Run local/CI tests and inspect the diff before merge.
4. Merge only when required checks pass; verify the resulting `main` SHA.
5. Do not claim deployment, staging integration or production readiness without direct evidence.
6. Preserve local/offline learning and fail-closed cloud settings until explicit release gates are met.
