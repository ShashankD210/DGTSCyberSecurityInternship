# Full implementation execution plan

Project: DGTSCyberSecurityInternship  
Repository baseline: main after documentation plan PR #46; subsequent implementation commits recorded in the change log  
Plan date: 5 December 2026  
Target path: staging first, production only after explicit owner approval  
Change policy: repository owner has explicitly authorized direct commits to main for implementation. Production deployment, staging deployment, external resource changes and enabling real learner data remain separately approval-gated.

## 1. Objective

Deliver a secure, maintainable cybersecurity internship learning platform with public static learning content; managed identity and server-enforced authorization for real accounts; owner-scoped learner progress with tested RLS; privacy-by-design data handling; auditable CI/CD; controlled staging and production releases; rollback; and documented security architecture, IT audit, GRC and operations.

This is an implementation backlog and release gate. It does not represent completed functionality or legal/compliance certification.

## 2. Non-negotiable safeguards

1. Preserve existing demo behavior unless a reviewed change explicitly modifies it.
2. Follow the repository owner's latest explicit change authorisation; direct commits to main are currently authorised. Do not infer deployment approval from code-change approval.
3. Keep browser-local authentication labelled demo-only.
4. Keep Firebase synchronization disabled and Firestore deny-all until identity/database architecture is implemented and tested.
5. Never commit credentials, tokens, private keys, environment files or real learner data.
6. Use distinct staging and production provider resources, credentials, domains and GitHub environments.
7. Run relevant automated tests for every implementation change; do not claim tests that did not execute.
8. Do not merge, enable cloud sync, modify production resources or deploy without explicit owner approval.
9. Production is the eventual target; staging is the mandatory proving environment.
10. Technical controls alone do not establish ISO 27001, SOC 2, DPDPA or other compliance.

## 3. Target architecture

### User experience
- Static application hosted on Cloudflare Pages.
- Public curriculum remains accessible without an account.
- Local/offline progress remains available for demo mode.
- Authenticated mode is separate; protected operations require managed identity.

### Identity and API
- Proposed managed identity: Supabase Auth/OIDC, subject to owner/provider decision.
- Cloudflare Worker verifies provider-issued asymmetric JWTs.
- API validates issuer, audience, expiry, subject, request schema, origin and rate limit.
- Every protected request is authorized server-side; UI visibility is not authorization.
- Admin and mentor privilege assignment uses a trusted process and MFA/step-up controls.

### Data
- Supabase PostgreSQL with RLS and least-privilege grants.
- Learner progress is owner-scoped; mentor visibility requires explicit assignment; administrator access is narrowly controlled and audited.
- Journals/reflections/capstone drafts remain local-only by default unless separately approved with informed choice.
- Audit records contain metadata, not credentials or learner content.
- Export, correction, deletion, retention and backup expiry are designed before collection.

### Delivery and operations
- GitHub Actions runs tests, dependency/security scans and builds.
- Staging is manually gated and isolated.
- Production deploys only from protected main after review and approval.
- Post-deploy smoke tests verify deployed commit, routes, headers and API health.
- Maintain a known-good release and tested rollback path.

## 4. Work packages and exit gates

### WP-0 — repository baseline and documentation
- [x] Inspect repository tree, application, Worker, SQL migration, workflows and security documents.
- [x] Record current-state findings and constraints.
- [x] Create execution plan and dedicated test strategy.
- [x] Documentation PR #46 merged into main on 5 December 2026.
- [ ] Reconcile stale roadmap baseline metadata.

Exit: repository owner accepts the baseline and implementation backlog.

### WP-1 — reproducible build and supply-chain controls
- [x] Remove the legacy root Wrangler production deploy script; standardize root build/test convenience scripts on the nested app package.
- [ ] Finish canonical Pages build/deploy path review and staging deployment workflow.
- [x] Pin the Wrangler CLI to 4.171.0 in existing Pages/backend/staging workflows; Node is pinned to major 24.
- [ ] Commit reproducible lockfiles for deployable packages and review Node patch-level pinning.
- [ ] Verify third-party GitHub Actions are pinned to full commit SHAs.
- [x] Pages production deployment now requires manual dispatch from main and an explicit boolean approval input; ordinary pushes run validation only.
- [ ] Complete least-privilege workflow permissions and safe fork-PR behavior review.
- [ ] Add SBOM generation and dependency/license review.
- [ ] Add artifact attestation/provenance and verify release artifacts.
- [ ] Add secret scanning and push protection where available.
- [ ] Add required status checks and branch protection/ruleset (owner configuration).

Exit: reproducible builds and supply-chain evidence pass in CI; owner confirms branch rules.

### WP-2 — Worker API and identity hardening
- [ ] Validate JWT verification against a provisioned staging Supabase Auth issuer and JWKS.
- [ ] Test key rotation, malformed/expired/not-before tokens, wrong issuer/audience/algorithm, anonymous identities and invalid subjects.
- [ ] Verify CORS exact-origin behavior, preflight methods/headers and denied origins.
- [ ] Verify rate limiter is mandatory and fail-closed on protected routes.
- [x] Add 8-second abort timeouts to JWKS and Supabase REST requests; add regression tests for timeout signals.
- [x] Apply baseline security headers and no-store policy to Worker 204 responses, with regression assertions.
- [x] Add regression tests for oversized bearer tokens, JSON content-type enforcement and method handling.
- [ ] Test request size, JSON depth/node/string limits and unexpected keys against edge runtime.
- [x] Add no-store and baseline headers to Worker 204/OPTIONS responses with regression assertions.
- [ ] Review cache/security headers for every response, including errors.
- [ ] Review abuse controls, quotas, idempotency and observability.
- [ ] Keep service-role credentials out of Worker/browser; forward verified user token to RLS where appropriate.

Exit: automated Worker tests and real staging API acceptance pass.

### WP-3 — database/RLS hardening
- [ ] Review schema, constraints, grants, SECURITY DEFINER functions, search paths, triggers and RLS policies.
- [ ] Verify role grants cannot be self-assigned or modified through learner APIs.
- [ ] Verify administrator policy requires intended MFA assurance and trusted role grant.
- [ ] Verify mentor assignment creation/revocation is controlled by trusted administration.
- [ ] Test anonymous, learner A, learner B, assigned mentor, unassigned mentor and admin actors.
- [ ] Test horizontal/vertical authorization, direct REST access, update/delete boundaries and audit immutability.
- [ ] Verify deletion cascades and metadata-only audit behavior.
- [ ] Apply migration to isolated staging only after preflight and backup/recovery review.

Exit: pgTAP and real staging authorization matrix pass with redacted evidence.

### WP-4 — frontend managed identity integration
- [ ] Choose and pin supported browser SDK/version and document redirect origins.
- [x] Add a dormant, opt-in Worker API transport that accepts an in-memory managed-auth token getter; never persists bearer tokens.
- [x] Add transport controls for HTTPS-origin validation, no-cookie/no-store requests, redirect rejection, bounded response bodies, request timeout, safe error codes and versioned progress envelopes.
- [x] Add isolated unit tests for the transport security boundaries and include them in the full app test suite.
- [ ] Implement signup, verified login, logout, email recovery and session refresh/expiry. The transport is intentionally not activated: provider project, SDK, redirect origins and CSP API origin are not yet configured.
- [ ] Require MFA for privileged accounts.
- [ ] Remove demo login from authenticated production mode; keep demo mode distinct.
- [ ] Do not trust client-side roles, local storage or user metadata for permissions.
- [ ] Add browser tests for anonymous, authenticated, expired, revoked and logged-out states.
- [ ] Ensure public curriculum remains available without account creation.

Exit: UI and API both enforce identity boundary; positive and negative tests pass.

### WP-5 — consent-based learner progress
- [ ] Define data inventory and purpose for every synchronized field.
- [ ] Add explicit opt-in before first cloud transfer.
- [ ] Implement pull/push, schema versioning, conflict resolution, retry and offline behavior.
- [ ] Keep journals/reflections/capstone drafts local-only by default.
- [ ] Implement account export, sync revocation and deletion workflow.
- [ ] Verify deletion propagation and backup retention/expiry.
- [ ] Add two-user isolation and data minimization tests.

Exit: sync is opt-in, reversible, owner-scoped and documented.

### WP-6 — security, accessibility and quality engineering
- [ ] Add axe-core assertions for primary routes and interactive states.
- [ ] Add keyboard navigation, focus order, labels, contrast and reduced-motion checks.
- [ ] Add mobile viewport and cross-browser tests.
- [x] Add Pages smoke-test target validation so production checks require the canonical production hostname and staging checks require a dedicated non-production Pages hostname; include regression tests in the full suite.
- [ ] Add CSP/header integration tests against artifact and live staging host.
- [ ] Add XSS-safe rendering tests for content and user-controlled text.
- [ ] Add service-worker cache isolation tests; never cache private API responses.
- [ ] Add performance and broken-link checks.
- [ ] Add security regression tests for auth, CORS, RLS and rate limits.

Exit: required browser, accessibility, security and performance checks pass in CI and staging.

### WP-7 — GRC, IT audit and operational readiness
- [ ] Approve system scope, data-flow diagram, asset inventory and data classification; initial repository scope is documented.
- [x] Create draft risk register with likelihood, impact, treatment priorities and acceptance record (docs/RISK_REGISTER.md); owners and due dates remain to be assigned.
- [ ] Prepare and approve access control, acceptable use, secure development, change/release, vulnerability management, backup/recovery, vendor risk and retention policies.
- [x] Create draft control matrix referencing NIST CSF 2.0, ISO/IEC 27001:2022 themes, CIS Controls and OWASP (docs/GRC_CONTROL_MATRIX.md); formal scope and control validation remain open.
- [x] Create IT audit evidence register and test work programme (docs/IT_AUDIT_EVIDENCE_REGISTER.md); provider/operational evidence remains outstanding.
- [x] Draft incident severity, response lifecycle and playbooks (docs/INCIDENT_RESPONSE_PLAN.md); named contacts and exercises remain outstanding.
- [ ] Define RTO/RPO, backup encryption, restore tests and deletion from backups.
- [ ] Complete vendor/subprocessor, region, quota, cost and availability review.
- [ ] Complete applicable Indian privacy-law review with qualified counsel and approve privacy notice/grievance process.

Exit: accountable owners approve policies, risk treatment, evidence and operations. Do not claim certification based on a document pack.

### WP-8 — staging and production release
- [x] Add a manual-only Cloudflare Pages staging workflow that requires an explicit approval input and refuses to create a missing project.
- [ ] Owner provisions separate staging Cloudflare and Supabase resources.
- [ ] Owner configures the staging GitHub environment, branch restrictions, reviewers and staging-only secrets/variables as documented in docs/STAGING_DEPLOYMENT_RUNBOOK.md.
- [ ] Run staged migration preflight, migration, schema verification and authenticated API acceptance.
- [x] Add redacted authenticated staging acceptance evidence JSON, GitHub job summary and 30-day workflow artifact retention.
- [ ] Deploy frontend and Worker to staging; run smoke, header, accessibility, auth, RLS and rollback tests.
- [x] Document operator-controlled Pages/Worker rollback, database recovery boundaries and post-recovery acceptance in docs/ROLLBACK_AND_RECOVERY_RUNBOOK.md; live rehearsal remains outstanding.
- [ ] Obtain security, privacy, product and operations sign-off.
- [ ] Owner provisions separate production resources and production-only credentials.
- [ ] Verify main branch protection, required checks, production reviewers and least-privilege tokens.
- [ ] Release only after explicit owner approval; deploy from reviewed main.
- [ ] Verify deployed commit, routes, headers, health, monitoring and rollback.
- [ ] Enable real learner accounts and cloud sync only after all applicable gates pass.

Exit: written production acceptance, deployment evidence, rollback rehearsal and owner authorization are recorded.

## 5. Stop conditions

Stop release progression if secrets are exposed; a learner can access another learner's data; a client can self-assign a privileged role; anonymous/invalid JWTs reach protected data; RLS/rate limiting/origin restrictions fail open; privacy/retention/deletion decisions are unresolved; backup restore or rollback cannot be demonstrated; required checks fail or are bypassed; or deployed commit differs from approved release commit.

## 6. External owner actions

Source changes cannot create or approve external accounts or secrets. The repository owner must provision Cloudflare and Supabase projects, configure separate staging and production credentials/environments, configure branch protection and reviewers, and approve privacy/legal and operational decisions. Credentials belong only in provider/GitHub secret managers, never source control, PR comments or chat.

## 7. Change and approval log

| Date | Change | Branch / PR | Owner approval |
|---|---|---|---|
| 2026-12-05 | Baseline inspection and execution plan authored; PR #46 merged | docs/full-implementation-plan → main | Approved by repository owner |
| 2026-12-05 | Production Pages deployment gated behind explicit manual approval; legacy root deploy command removed | main commits f85a48a and a57c990 | Authorized direct-main implementation
| 2026-12-05 | Worker upstream timeouts and 204 response security headers with regression tests | main commits 657dba7, f973d79, 29f8bea, 8bd9b73, a7974b6 | Authorized direct-main implementation
| 2026-12-05 | Staging Pages workflow, pinned Wrangler CLI and staging runbook | main commits 456fd9e, 75a3819, 9c721f8, 32a8748, f325017 | Authorized direct-main implementation
| 2026-12-05 | Worker request hardening: bearer-token size limit, JSON media type enforcement and Allow header; fixed regex after CI caught escaping error | main commits 814c759, a0685a8, 9f2f9da | Authorized direct-main implementation; backend CI passed on 9f2f9da |
| 2026-12-05 | Draft GRC control matrix, IT audit evidence register, risk register and incident response plan added | main commits d2d8a2e, fa70f95, b742e24, feb2e85 | Authorized direct-main implementation; approvals/evidence remain open |
| — | Staging deployment | Owner-gated | Required |
| — | Production deployment | Owner-gated | Required |

| 2026-12-05 | Added live staging Worker health/anonymous-denial smoke probes with regression tests; authenticated acceptance now emits redacted, commit/run-linked JSON evidence retained as a 30-day Actions artifact | main commits 5fdae60, f997041, 36d6e47, 230b6b6, f2ccf2a, 5590f08, c8c38aa, 1ac4a2e | Authorized direct-main implementation; CI verification in progress |

## 8. Final release statement

The target is production, but the implementation path is staging-first. No deployment is authorized by this plan. Production deployment requires the manual workflow dispatch approval input and all release gates. Staging deployment and external resource changes remain owner-gated. The project remains a demo until applicable security, privacy, operational and release gates have objective evidence and explicit owner approval.


## 9. Work package status update

- 5 December 2026: Worker API added a 16 KiB bearer-token size limit, application/json enforcement for progress writes and an Allow header for unsupported methods. Regression tests were added. CI initially caught an escaping error in the content-type regex; it was corrected in commit 9f2f9da. Backend Worker and database CI then passed in run 47479315760.
- 5 December 2026: Added draft GRC control matrix, IT audit evidence register, risk register and incident response plan. These are governance artifacts, not evidence of operating controls or compliance. Owners, approvals, provider evidence and exercises remain outstanding.
- 5 December 2026: Repository owner authorised direct commits to main. Staging/production deployment, external resources and real learner-data activation remain separately approval-gated.


## 10. Rollback and recovery documentation update

- 5 December 2026: Added docs/ROLLBACK_AND_RECOVERY_RUNBOOK.md covering Cloudflare Pages and Worker version recovery, database migration/restore boundaries, environment separation, post-recovery acceptance and evidence capture. Linked it from README. This is documentation only: no provider rollback, deployment, database restore or live disaster-recovery rehearsal was performed. RTO/RPO, backups and live rehearsal remain open.


## 11. Pages deployment-target isolation update

- 5 December 2026: Hardened the shared Pages post-deployment smoke test. CI now declares `DEPLOYMENT_ENV` explicitly; production checks accept only the canonical production Pages origin, while staging checks accept only a dedicated non-production `*.pages.dev` hostname. The validator rejects non-HTTPS URLs, credentials, ports, paths, queries and fragments. Added automated regression tests and included them in `test:all`. This is a guardrail test change; no Pages deployment was performed by this commit.
