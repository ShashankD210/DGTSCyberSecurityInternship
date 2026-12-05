# Repository hardening review

**Repository:** `ShashankD210/DGTSCyberSecurityInternship`  
**Review branch:** `chore/repository-hardening-review`  
**Baseline branch:** `main`  
**Baseline commit reviewed:** `2895faa5b3b67a4d38ba53a86b82ae20a2b35625`  
**Review date:** 5 December 2026  
**Scope:** Repository structure, deployment workflow, CI run evidence, security configuration, authentication boundaries, backend readiness and deployment documentation.

## Executive decision

**Suitable for a controlled public educational-demo release after the deployment prerequisites below are completed. Not approved for production learner accounts or sensitive learner data.**

The repository has a meaningful security baseline: automated browser tests, CodeQL, dependency auditing, security headers, fail-closed Firestore rules, disabled Firebase sync, and a separately tested backend foundation. These controls do not make the browser-local demo login a trusted identity system, and the backend is not provisioned or integrated.

## Verified repository and CI evidence

- The repository is public, active, and uses `main` as its default branch.
- The latest inspected commit on `main` was `2895faa5b3b67a4d38ba53a86b82ae20a2b35625`.
- The backend security and tests workflow completed successfully for that commit (run [47475041941](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47475041941)).
- The Pages workflow validation job completed successfully for that commit (run [47475041844](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47475041844)); its production deployment job failed at **Check Cloudflare deployment credentials**.
- The Security Analysis workflow completed successfully against that same latest inspected `main` commit (run [47475041837](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47475041837)).
- After the documentation changes in this PR, the complete Pages validation job passed on PR head `4481b506020c2e66eb93a39626123f57bbe55278` (run [47476489117](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47476489117)). Successful steps included dependency installation, Playwright Chromium installation, JavaScript syntax checks, security configuration checks, required-file checks, all browser regression suites (`npm run test:all`), Pages artifact build and artifact-content exclusions. The deployment job was correctly **skipped** for the pull request; no live deployment occurred.
- CodeQL static analysis, dependency review, and npm dependency audit all passed for the PR head (run [47476489115](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47476489115)).
- GitHub Advanced Security's PR code-scanning AI findings job completed successfully (run [47476493417](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47476493417)).
- The Cloudflare deployment failure on `main` is a missing/unavailable configuration prerequisite, not evidence of a failed application build: the workflow explicitly requires both `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as production-environment secrets.
- The app's Firebase adapter explicitly reports cloud sync disabled. Root `firestore.rules` denies all reads and writes.
- The Worker API requires configured Supabase settings, an allowed-origin configuration and a rate-limit binding; without those dependencies its protected routes fail closed.
- GitHub Pages is not enabled. Cloudflare deployment has not been verified as live.

### Test coverage verified by CI

| Test / control | PR result |
|---|---|
| Dependency installation (`npm ci`) | Passed |
| Playwright Chromium installation | Passed |
| JavaScript syntax checks | Passed |
| Security configuration checks | Passed |
| Required HTML/assets/rules files | Passed |
| Logging tests | Included in `npm run test:all`; passed |
| Browser smoke/regression suite | Passed |
| Behaviour/accessibility suite | Passed |
| Offline suite | Passed |
| Cloudflare Pages artifact build and allow/deny file checks | Passed |
| CodeQL static analysis | Passed |
| npm audit (high severity threshold) | Passed |
| Dependency review (high severity threshold) | Passed |
| Live Cloudflare deployment | Not run for PR; main deployment remains blocked by missing credentials |
| Live HTTP/header acceptance | Not run; no verified production deployment |

These are CI results reported by GitHub Actions, not a claim that a local clone or external production environment was tested in this session. A direct local clone was unavailable in the execution environment because outbound DNS/network access to GitHub was blocked.

## Findings and disposition

| Area | Finding | Priority | Disposition |
|---|---|---:|---|
| Deployment | Production deployment is blocked because the Cloudflare production environment credentials are unavailable to the workflow. | High | Account-owner action; do not bypass the gate. |
| Hosting docs | The nested app deployment guide contained older conflicting hosting instructions and an HSTS `includeSubDomains` example, while the current root runbook correctly warns against enabling it before all subdomains are HTTPS-ready. | High | Updated in this branch to make the current Cloudflare Pages/Wrangler pipeline authoritative and remove the unsafe legacy example. |
| Identity | Browser-local login and client-side roles are demo-only and cannot secure server data. | Critical for real accounts | Retain demo-only warning; do not enable real accounts or cloud sync. |
| Data storage | Firestore rules are deny-all and Firebase sync is disabled. | Intentional control | Preserve fail-closed configuration. |
| Backend | Worker/Supabase/Postgres components exist but external projects, secrets, staging migration and frontend integration are not evidenced as complete. | High for real accounts | Keep separate from static release; finish staging acceptance before integration. |
| GitHub governance | Branch protection and required status checks could not be verified through the available repository connection. The branch-protection endpoint returned an access-denied response. | High | Repository owner must verify in GitHub Settings; no claim of protection is made. |
| Production runtime | No live Cloudflare deployment or custom-domain response-header verification was evidenced. | High | Complete after credentials/project setup and successful deployment. |

## Changes made on this branch

1. Replaced the legacy nested deployment guide with current, consistent instructions for Cloudflare Pages via GitHub Actions and Wrangler.
2. Removed the obsolete suggestion to publish the repository root directly from GitHub Pages or publish directory `.` as the current deployment path.
3. Removed the old HSTS `includeSubDomains` examples and explicitly aligned the guidance with the current host-scoped policy.
4. Added this review record, including CI test evidence, limitations and owner actions.

No production secrets, environment settings, Cloudflare resources, branch-protection settings or live deployments were changed. The `main` branch was not modified.

## Required account-owner actions

1. In Cloudflare, create/confirm the Pages project `dgts-cyber-internship` and use `main` as its production branch.
2. Create a narrowly scoped Cloudflare API token with only the Pages deployment permissions required by the workflow.
3. In GitHub Settings → Environments, create/inspect `production`, restrict deployment branches to `main`, and require reviewer approval where available.
4. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as secrets on the `production` environment. Never commit or paste them into issues, pull requests or chat.
5. Protect `main`: require pull requests, at least one review where supported, and successful validation/security checks; disallow force pushes and deletion.
6. Re-run the Pages workflow. Confirm both validation and deployment jobs pass, then inspect the live routes and response headers.
7. Keep the app labelled as a demo. Do not collect real learner data until managed identity, API authorization, RLS, consent, privacy/legal review, deletion, backup/restore and incident-response gates are complete.

## Release decision

- **Static demo:** Conditional go, after Cloudflare setup and live smoke tests pass.
- **Production accounts / personal learner records:** No-go until the backend and privacy/security gates are completed and independently verified.
- **Compliance claims:** Do not claim ISO 27001, SOC 2, DPDPA compliance or certification based only on repository controls.

## Evidence links

- [PR Pages validation run 47476489117](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47476489117)
- [PR Security Analysis run 47476489115](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47476489115)
- [PR code-scanning findings run 47476493417](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47476493417)
- [Main Pages workflow run 47475041844](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47475041844)
- [Main backend workflow run 47475041941](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47475041941)
- [Main Security Analysis run 47475041837](https://github.com/ShashankD210/DGTSCyberSecurityInternship/actions/runs/47475041837)
- [Cloudflare deployment runbook](../CLOUDFLARE_DEPLOYMENT_RUNBOOK.md)
- [Security operations runbook](../SECURITY_OPERATIONS.md)
