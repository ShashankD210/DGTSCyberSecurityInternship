# Repository inspection — 5 December 2026

Repository: ShashankD210/DGTSCyberSecurityInternship  
Inspected branch: main  
Baseline: 2895faa5b3b67a4d38ba53a86b82ae20a2b35625  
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
The Worker source includes RS256/ES256 JWT verification using JWKS; issuer, audience, expiry, subject UUID and anonymous-session checks; CORS origin allowlisting; bounded JSON body reading and progress-envelope validation; profile and learner progress routes; a required configured rate-limit binding for protected API configuration; and sanitized upstream errors.

Follow-up: validate the complete token-verification contract against a real staging Supabase project. Test key rotation, issuer/JWKS alignment, malformed tokens, origin behavior, rate-limit failure and upstream outages. Source inspection is not proof of live identity-provider compatibility.

### Database
The baseline migration defines profiles, roles, mentor assignments, learner progress and metadata-only audit events, with RLS enabled and policy/grant verification scripts.

Follow-up: run the migration and pgTAP matrix in isolated CI and then against a provisioned staging Supabase project. Verify anonymous denial, learner ownership, cross-learner isolation, mentor assignment boundaries, admin MFA/role restrictions, role grant governance, audit immutability and deletion behavior.

### CI/CD and hosting
- Pages validation builds current-v1.1.0/pages-dist and checks artifact inclusion/exclusion.
- Production Pages deployment runs only from main and uses the GitHub production environment.
- Production deployment requires CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.
- Staging Worker/database workflows are separate and manually/environment gated.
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
| RI-06 | Medium | Root package scripts include an alternate/legacy deploy path alongside documented Pages workflow | Review and consolidate/deprecate only after checking consumers and runbooks |
| RI-07 | Medium | Worker invokes Wrangler remotely and no Worker lockfile was present in inspected tree | Pin toolchain versions and commit reproducible lockfile; verify in CI |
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
