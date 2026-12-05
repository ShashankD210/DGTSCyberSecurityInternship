# IT Audit Evidence Register

**System:** DGTS Cybersecurity Internship learning platform  
**Evidence cut-off:** 5 December 2026  
**Status:** Working evidence index; no independent audit opinion is expressed.

## Evidence handling rules

Preserve immutable workflow URLs, commit SHAs, timestamps, test reports and deployment IDs. Record source, scope, period, owner and reviewer. A passing test proves only the behavior covered in that environment. Repository configuration is not proof that a cloud control is enabled or operating. Redact secrets, bearer tokens, personal data and learner progress. Mark evidence not obtained rather than inferring it from design.

## Evidence register

| ID | Control area | Evidence / source | Status | Demonstrates | Limitation / next evidence |
|---|---|---|---|---|---|
| EV-001 | Repository baseline | Main baseline commit 2895faa5b3b67a4d38ba53a86b82ae20a2b35625 | Available | Initial inspection baseline | Preserve snapshot and change history |
| EV-002 | Governance plan | docs/IMPLEMENTATION_EXECUTION_PLAN.md | Available | Work packages, stop conditions and owner dependencies | Formal approval and named owners required |
| EV-003 | Security review | docs/REPOSITORY_INSPECTION_2026-12-05.md | Available | Architecture, risks, test evidence and release posture | Independent technical review outstanding |
| EV-004 | Test strategy | docs/TEST_STRATEGY.md | Available | Frontend, API, database and release test cases | Link each case to actual result and commit |
| EV-005 | Static site CI | Run 47478713497, commit ddadd1a87d8f2122a26dc95f1615eb73d4c4c2d6 | Passed | Dependency install, syntax/security checks, HTML, browser regression and Pages artifact checks | Newer commits need rerun; no deployment implied |
| EV-006 | Worker/database CI | Run 47479315760, commit 9f2f9da61cc423aee5f369e5e292c9b2d82a2c9f | Passed | Worker syntax/config checks, Worker unit/security tests, migration security invariants and disposable PostgreSQL RLS matrix | Not proof for live Supabase or later code commits |
| EV-007 | Security scanning | .github/workflows/security.yml | Configured; latest status to verify | CodeQL and npm audit are defined | Capture latest completed reports and disposition |
| EV-008 | Dependency governance | Nested app package-lock.json and npm audit workflow | Partial | Locked frontend dependency install and audit | Root/backend reproducibility and SBOM remain open |
| EV-009 | Production release gate | .github/workflows/pages.yml | Implemented in repository | Production job requires manual dispatch from main and explicit approval input | Verify protected environment, reviewers and secret scope |
| EV-010 | Staging release gate | .github/workflows/pages-staging.yml | Implemented; not executed | Manual approval, staging environment and pre-existing-project check | Obtain staging resource/secret setup and successful run |
| EV-011 | Staging operator guide | docs/STAGING_DEPLOYMENT_RUNBOOK.md | Available | Required variables, secrets and acceptance steps | Owner must provision and review |
| EV-012 | API authentication | backend/worker/src/index.js | Implemented in repository; integration partial | JWT signature/claims, JWKS refresh, user-derived IDs, rate limiting and fail-closed config | Execute live tests against dedicated staging Supabase Auth |
| EV-013 | API input controls | Worker source and backend/worker/test/worker.test.js; run 47479315760 | Passed on commit 9f2f9da61cc423aee5f369e5e292c9b2d82a2c9f | Bounded body/envelope, token size, media type and method handling covered by tests | Not proof of real edge runtime behavior; re-run after subsequent Worker changes |
| EV-014 | Database authorisation | Supabase migration and migration-security tests | CI passed on earlier commit | RLS, policies, triggers and grants on disposable PostgreSQL | Verify deployed staging schema and two-user ownership matrix |
| EV-015 | Frontend identity boundary | assets/auth.js, assets/login.js and login.html | Known limitation documented in UI | Browser-local login is explicitly labelled demo-only | Integrate managed auth and remove local role trust |
| EV-016 | Cloud sync boundary | assets/firebase.js | Disabled | Firebase sync remains disabled pending verified UID-based auth | Verify no alternate sync path enables sensitive cloud writes |
| EV-017 | Privacy lifecycle | docs/PRIVACY_DATA_LIFECYCLE.md | Draft | Data lifecycle requirements and legal-review dependency | Approve notice, purpose, retention, deletion and grievance process |
| EV-018 | Incident response | docs/INCIDENT_RESPONSE_PLAN.md | Draft | Response roles and playbooks defined | Name responders and conduct tabletop exercise |
| EV-019 | Backup and recovery | No live evidence obtained | Not obtained | No backup/restore operation verified | Capture configuration, restore log and measured RPO/RTO |
| EV-020 | Provider security | Cloudflare/Supabase tenant settings | Not obtained | No claim about provider configuration | Capture redacted settings, region, access review and audit evidence |
| EV-021 | Deployment evidence | Cloudflare Pages deployment records | Not obtained for this implementation | No staging or production deployment performed | After explicit approval, capture deployment ID, commit SHA and smoke-test output |
| EV-022 | Privacy/legal review | Approved privacy notice and legal assessment | Not obtained | No compliance conclusion | Obtain qualified review and retain approval |

## Audit test work programme

| Test ID | Objective | Procedure | Expected result | Evidence |
|---|---|---|---|---|
| AT-01 | Change governance | Inspect branch rules, required reviews and status checks | Main protected by review and status gates | Redacted branch protection export and sample PR |
| AT-02 | Release separation | Inspect environment restrictions and workflow inputs | Separate environments; explicit approval; no secrets in repository | Environment configuration and workflow run |
| AT-03 | Identity boundary | Verify local demo session cannot access protected API without managed JWT | API denies request; no privileged data access | Sanitised request/response |
| AT-04 | Tenant isolation | Learner A attempts read/update/delete of learner B progress | RLS/API deny cross-user access | Staging two-user report |
| AT-05 | Role governance | Attempt learner role escalation and unauthorised assignment/audit writes | Forbidden writes denied | pgTAP and staging output |
| AT-06 | Input boundaries | Send oversized body/token, malformed JSON, invalid media type and unsupported methods | Stable 4xx; no unintended provider side effects | CI report and redacted test cases |
| AT-07 | Monitoring | Trigger rate limit and controlled staging failure | Alert generated and routed | Alert ID, timestamp and acknowledgement |
| AT-08 | Data lifecycle | Export, correct and delete test learner; inspect backups/logs | Rights workflow works; backup expiry documented | Request records and deletion verification |
| AT-09 | Recovery | Restore backup to isolated staging | RPO/RTO measured; data integrity verified | Restore log and validation report |
| AT-10 | Incident readiness | Tabletop credential exposure and learner-data incident | Roles and escalation decisions clear | Exercise minutes and action register |

## Evidence acceptance checklist

- [ ] Evidence ID and control reference assigned.
- [ ] Exact commit, workflow run or provider resource identified.
- [ ] Timestamp, collection method, scope and environment recorded.
- [ ] Secrets and personal data redacted.
- [ ] Evidence reviewed by someone other than implementer where practical.
- [ ] Exceptions and limitations recorded.
- [ ] Remediation owner and due date assigned.
- [ ] Retention location and access permissions recorded.

## Audit conclusion template

**Conclusion:** Not yet assessed. This register indexes repository and CI evidence only. A formal IT audit conclusion requires defined scope and criteria, sampling, provider evidence, interviews, operating-effectiveness testing and independent review.


## Evidence update — 5 December 2026

Backend workflow 47479315760 completed successfully for commit 9f2f9da61cc423aee5f369e5e292c9b2d82a2c9f. Both the Worker job and isolated database RLS job passed, including syntax, Wrangler configuration, Worker unit/security tests, migration security invariants and the pgTAP authorization matrix. This is CI evidence only; it does not demonstrate a deployed staging service. Pages and security checks for later documentation commits must be checked independently.


## Evidence update — Worker API trust boundary — 5 December 2026

EV-023 — Backend workflow run 47479924382, commit 93bf66f33e9d53554a6a9dfc7231ff290ca67980. Result: Passed. Scope: Worker syntax checks, Wrangler production/staging dry-run configuration validation, Worker unit/security tests (including JWKS body/key-set bounds, JWK signature-use/key-operation validation, redirect rejection and upstream timeout configuration), migration security invariants, and disposable PostgreSQL RLS tests. Limitation: CI does not prove live Cloudflare/Supabase configuration, production provider behavior or staging deployment.


## Evidence update — full backend validation — 5 December 2026

EV-024 — Backend workflow run 47480049853, commit dd1af1933621933ff1391c1fb30b357a99cb5974. Result: Passed. Worker job: syntax checks, production/staging Wrangler dry-run configuration validation, 49/49 Node tests, and migration source-security checks. Database job: isolated PostgreSQL bootstrap, migration preflight, migration apply, schema/RLS/policy/trigger/grant verification and pgTAP authorization matrix all passed. Limitation: disposable CI PostgreSQL and unit mocks do not establish live Supabase/Cloudflare staging integration.
