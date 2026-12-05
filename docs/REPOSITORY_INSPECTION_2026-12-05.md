# Repository inspection — 5 December 2026

Repository: ShashankD210/DGTSCyberSecurityInternship  
Inspected branch: main  
Inspection baseline: 2895faa5b3b67a4d38ba53a86b82ae20a2b35625
Implementation updates through main: 6703c2880e738ff3859cd544044899d4e34558c8  
Related review: https://github.com/ShashankD210/DGTSCyberSecurityInternship/pull/45

## Scope and limitation

This is a source/configuration inspection of the repository tree, frontend, Worker API, database migration, workflows and governance documentation. It is not a penetration test, live staging test, production deployment verification, legal opinion or certification audit.

## Executive conclusion

The repository contains a static cybersecurity learning application and a separately maintained Cloudflare Worker + Supabase PostgreSQL backend foundation. It also contains browser tests, backend tests, database authorization tests, deployment workflows and security/GRC planning documents.

The application must remain a public educational demonstration until managed identity, API, database, privacy and operational release gates are completed. The frontend is not connected to the Worker/Supabase backend. Browser-local login and browser storage are not trusted identity or authorization boundaries. Firebase synchronization is disabled and Firestore rules deny all access.

CI evidence exists for static/browser/backend checks from earlier runs. These results do not establish that external Cloudflare or Supabase resources exist, that a migration has been applied to a real staging database, or that a live site is operating securely.

## Inventory

| Component | Observed paths | Result |
|---|---|---|
| Static application | current-v1.1.0/cyber-internship-app | HTML/CSS/JS, content JSON, local progress and browser tests |
| Generated artifact | current-v1.1.0/hosted | Generated copy; regenerate from source, do not edit independently |
| Worker API | backend/worker | JWT verification, profile/progress routes, CORS allowlist, bounded JSON, rate-limit binding |
| Database | backend/database | PostgreSQL migration, RLS tests, preflight and schema verification |
| Static CI/deploy | .github/workflows/pages.yml | Browser validation, artifact build, production-only Cloudflare deployment gate |
| Backend CI | .github/workflows/backend.yml | Worker tests/config validation and isolated PostgreSQL/pgTAP checks |
| Security CI | .github/workflows/security.yml | CodeQL, dependency audit and dependency review |
| Staging automation | worker-staging.yml and staging-database-migration.yml | Manual/environment-gated workflows |
| Governance docs | SECURITY.md, SECURITY_OPERATIONS.md, docs/PRIVACY_DATA_LIFECYCLE.md | Baseline policies and checklists |

## Verified current-state observations

### Application and identity
- The application is static HTML, CSS and JavaScript.
- Learner progress is held in browser storage and can be exported/imported.
- Browser-local login is documented as demonstration-only.
- No production identity provider is connected to the frontend.
- Firebase cloud sync is disabled; Firestore rules are deny-all.
- The Worker/Supabase backend is not integrated with the browser application.

Security consequence: client-side roles, browser storage and UI route guards must not authorize real learner, mentor or administrator data.

### Worker API
The Worker source includes RS256/ES256 JWT verification using JWKS; issuer, audience, expiry, subject UUID and anonymous-session checks; CORS origin allowlisting; bounded JSON body reading and progress-envelope validation; profile and learner progress routes; a required configured rate-limit binding for protected API configuration; sanitized upstream errors; 8-second abort timeouts for JWKS/Supabase requests; and baseline security headers on 204 responses.

Follow-up: validate the complete token-verification contract against a real staging Supabase project. Test key rotation, issuer/JWKS alignment, malformed tokens, origin behavior, rate-limit failure and upstream outages. Source inspection is not proof of live identity-provider compatibility.

### Database
The baseline migration defines profiles, roles, mentor assignments, learner progress and metadata-only audit events, with RLS enabled and policy/grant verification scripts.

Follow-up: run the migration and pgTAP matrix in isolated CI and then against a provisioned staging Supabase project. Verify anonymous denial, learner ownership, cross-learner isolation, mentor assignment boundaries, admin MFA/role restrictions, role grant governance, audit immutability and deletion behavior.

### CI/CD and hosting
- Pages validation builds current-v1.1.0/pages-dist and checks artifact inclusion/exclusion.
- Production Pages deployment is restricted to a manual workflow dispatch from main with an explicit boolean approval input and the GitHub production environment.
- Production deployment requires CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.
- Staging Pages, Worker and database workflows are separate and manually/environment gated; Pages staging requires an explicit approval input and a pre-provisioned project.
- GitHub Pages is disabled.
- No live Cloudflare or Supabase environment was verified in this inspection.

Follow-up: configure a separate staging environment, staging-only secrets and protected deployment reviewers. Production credentials must not be reused in staging.

## Findings and recommended disposition

| ID | Priority | Finding | Recommended action |
|---|---|---|---|
| RI-01 | Critical release gate | Browser-local authentication and browser storage are not production identity/authorization | Keep real accounts and shared learner data disabled until managed identity and server authorization are integrated and tested |
| RI-02 | Critical release gate | Worker/database foundation is not proven live or connected to UI | Provision isolated staging and run authenticated two-user acceptance tests before frontend integration |
| RI-03 | High | No live deployment evidence from this inspection | Use staging first; capture deployed commit, headers, routes, API health and rollback evidence |
| RI-04 | High | Privacy notice, retention, deletion, backups and incident operations require owner approval | Complete privacy/data lifecycle decisions and operational exercises before real learner data |
| RI-05 | High | Production secrets and environment protection are external account configuration | Configure least-privilege credentials, branch restrictions and required reviewers outside Git |
| RI-06 | Medium | Root package scripts previously included an alternate/legacy deploy path alongside documented Pages workflow | **Mitigated in main:** removed the unguarded root Wrangler deploy command and Wrangler dependency; root scripts now delegate build/test to the nested app package |
| RI-07 | Medium | Worker has no dedicated lockfile; CI previously used a floating Wrangler major | **Partially mitigated in main:** Wrangler CLI pinned to 4.171.0 in Pages/backend/staging workflows; reproducible dependency lockfile and package-local install remain outstanding |
| RI-08 | Medium | Existing roadmap baseline metadata is stale relative to inspected main SHA/date | Reconcile baseline and review metadata |
| RI-09 | Medium | Accessibility and end-to-end coverage should expand beyond smoke/regression coverage | Add axe assertions, keyboard flows, mobile viewport tests and negative authorization cases |
| RI-10 | Medium | SBOM, release provenance and artifact integrity are not evidenced as completed | Add SBOM generation, artifact attestation/provenance and release verification |

Priorities describe release risk, not a claim that every finding is an exploitable vulnerability.

## Existing test evidence and limitations

Previously completed GitHub Actions checks include frontend syntax/configuration and HTML checks; browser smoke, behavior and offline suites; Pages artifact build and inclusion/exclusion checks; Worker syntax/configuration and unit/security tests; isolated PostgreSQL migration/RLS tests; CodeQL; npm dependency audit; and dependency review.

Latest hardening-branch runs:
- Pages validation: https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47476654414
- Security analysis: https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47476654392
- Code scanning: https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47476655105

These runs were against documentation-only branch commit d1230fac8cd204a1671ddb032eb163301c152111; they are not proof for future implementation commits. Production deployment was not performed. The Pages deployment job was skipped for the pull request.

## Release posture

Not approved for real learner accounts, confidential data or production backend use. Continue public educational content and local-only demo progress. Do not enable cloud sync, Firebase access, production identity or production API traffic until the release gates in docs/IMPLEMENTATION_EXECUTION_PLAN.md are met.

## Inspection checklist
- [x] Repository tree and main baseline identified.
- [x] Frontend, backend, database and workflow structure reviewed.
- [x] Current authentication/data limitations recorded.
- [x] Hosting/deployment boundaries recorded.
- [x] Existing CI evidence and its limitations recorded.
- [ ] Account-owner staging resources configured and verified.
- [ ] Authenticated staging acceptance completed.
- [ ] Privacy, operational and security approvals recorded.
- [ ] Production deployment and live acceptance approved by repository owner.


## Implementation updates after the initial inspection

The repository owner subsequently authorized direct commits to `main`. The following changes were pushed after the initial inspection baseline:

- Production Pages deployment now requires manual dispatch from `main` and `approve_production_deploy=true`; normal pushes validate only.
- The root-level unguarded Wrangler deploy script and floating root Wrangler dependency were removed.
- Wrangler CLI usage in Pages, backend and Worker staging workflows is pinned to `4.171.0`.
- Added a separate manual-only Pages staging workflow. It requires `approve_staging_deploy=true`, uses the GitHub `staging` environment, verifies a pre-existing staging project and never creates provider resources.
- Added `docs/STAGING_DEPLOYMENT_RUNBOOK.md` describing required staging secrets, variables, reviewer controls and acceptance.
- Worker JWKS and Supabase REST fetches now use 8-second abort timeouts; regression tests assert timeout signals.
- Worker preflight and deletion 204 responses now receive no-store and baseline security headers; regression tests assert them.
- Updated the README and implementation plan to reflect the new release controls.

These changes have been pushed to main, but the latest GitHub Actions runs were still in progress at the time this update was authored. No staging or production deployment was executed. External Cloudflare/Supabase resources and GitHub environment secrets/reviewers remain owner-provisioned.


## Follow-up implementation evidence — 5 December 2026

- Worker request validation was strengthened with a 16 KiB bearer-token size limit, application/json enforcement for progress writes and an Allow header on 405 responses.
- Regression tests cover oversized tokens (including rejection before JWKS lookup), non-JSON progress writes and supported-method response headers.
- An initial Worker CI run caught a malformed regular-expression escape; the source was corrected in commit 9f2f9da61cc423aee5f369e5e292c9b2d82a2c9f.
- Backend workflow run 47479315760 passed for that corrected Worker commit: Worker syntax, Wrangler configuration, unit/security tests, migration security checks and the disposable PostgreSQL RLS matrix all passed.
- Draft GRC control matrix, IT audit evidence register, risk register and incident response plan were added under docs/. They do not constitute independent assurance or proof of compliance.
- The Pages validation run 47478713497 passed on commit ddadd1a87d8f2122a26dc95f1615eb73d4c4c2d6. Validation for subsequent documentation-only commits remains separate and must be checked; no staging or production deployment was executed.


## Worker hardening follow-up — 5 December 2026

The Worker now rejects redirect responses from JWKS and Supabase REST endpoints, bounds JWKS response bodies to 64 KiB and key sets to 100 entries, validates signing-key metadata (key ID length, signature use and verify key operation), and retains the 8-second upstream abort timeout. Regression tests cover oversized JWKS, oversized key sets, invalid key operations, redirect policy and timeout configuration.

Backend CI run 47479924382 passed for Worker commit 93bf66f33e9d53554a6a9dfc7231ff290ca67980: syntax check, Wrangler dry-run validation, Worker unit/security tests, migration security invariants and the disposable PostgreSQL RLS authorization matrix passed. Earlier intermediate commits in this change sequence had syntax/test failures; these were corrected, and the final run passed. This evidence is not a live provider integration or deployment test.


## Final backend CI evidence — 5 December 2026

Backend workflow run 47480049853 completed successfully for commit dd1af1933621933ff1391c1fb30b357a99cb5974. The Worker job passed syntax, Wrangler production/staging dry-run configuration checks, 49/49 unit/security tests and migration source checks. The database job passed isolated PostgreSQL bootstrap, migration preflight/apply, schema security verification and the pgTAP RLS authorization matrix. This is strong repository/CI evidence, but not proof of live provider integration or a deployed staging environment.
