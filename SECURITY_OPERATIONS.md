# Security operations and production-readiness runbook

**Current release:** Static educational demonstration only.  
**Last reviewed:** 4 December 2026.

## Implemented repository controls

- Pull-request CI runs JavaScript syntax, security-configuration, browser regression, accessibility and Pages-artifact checks.
- The separate Security Analysis workflow runs CodeQL JavaScript/TypeScript analysis, an npm audit of locked direct/transitive dependencies, and dependency review on pull requests.
- The CodeQL and dependency-audit jobs also run weekly and on demand.
- The static app remains fail-closed: browser-local login is a demonstration, Firebase cloud sync is disabled, and Firestore rules deny all reads and writes.
- Production deployment is isolated behind the GitHub Actions `production` environment and requires Cloudflare environment secrets.

A workflow being present is not proof that it has passed. Review the latest run and resolve findings before release. Configure branch protection to require the applicable validation and security checks; repository settings are outside source control and must be verified by a repository administrator.

## Production identity gate — not yet enabled

Do not activate Google sign-in, public registration for real accounts, cloud sync, or shared learner records until all items below are complete:

1. Create and own the production Firebase project and web app; register the exact production hostname and approved preview domains.
2. Enable Firebase Authentication providers intentionally (Google and/or email/password), email verification, verified email recovery, abuse protections and MFA for privileged staff.
3. Add only public Firebase web-app runtime configuration to the deployment environment. Never commit Admin SDK service-account JSON, private keys, OAuth client secrets or service-role credentials.
4. Implement provider SDK initialization and explicit sign-in/sign-out/error/session-expiry flows. Keep the current Google controls disabled until the integration is tested.
5. Verify Firebase ID tokens on a trusted backend before authorizing any sensitive operation. A static site and client-side role checks cannot provide this boundary.
6. Provision admin/mentor roles through a trusted operator process. Public signup must never accept a role or grant elevated privileges.
7. Key user data by verified Firebase UID. Replace deny-all Firestore rules only after writing and emulator-testing ownership and field-level restrictions.
8. Add tests for anonymous access, cross-user read/write, role escalation, expired/revoked sessions, account recovery and administrator-only actions.
9. Add audit events, rate limiting/abuse monitoring, backup/restore, retention/deletion and an incident-response process.
10. Complete privacy/legal review and publish an accurate privacy notice before collecting learner personal data.

If a trusted backend is not being built, keep cloud sync disabled and retain local export/import only. Do not treat a Firebase client SDK or hidden UI button as server-side authorization.

## Hosting and release gate

- Create the Cloudflare Pages project `dgts-cyber-internship`.
- Configure a least-privilege Cloudflare API token and account ID as secrets on the GitHub Actions `production` environment.
- Restrict that environment to `main`; configure required reviewers where available.
- Protect `main` with pull-request review and successful validation/security checks.
- Confirm the Pages deployment and post-deployment route/header smoke test both pass.
- Check the live domain, CSP, HSTS, redirects, browser console, mobile layout, service-worker update and offline behavior.
- Record the deployed commit and last-known-good deployment; test rollback.

The repository cannot create external Firebase/Cloudflare projects, configure account ownership, accept secrets, set GitHub environment protection, or verify a custom domain. Those steps require the account owner in the relevant consoles. Never paste credentials into an issue or chat.

## Privacy, data lifecycle and incident response

Before collecting real learner data, document:
- Data categories and purpose; collect the minimum fields required.
- Lawful basis/notice and user-facing contact for privacy requests.
- Retention periods, deletion workflow, backup expiry and deletion verification.
- Role-based access to learner, mentor and administrator data.
- Audit-log fields and retention; never log passwords, tokens, secrets or private reflection content.
- Backup schedule, restore test, recovery objectives and incident escalation.
- Vendor/subprocessor list, hosting region and any cross-border transfer review.

Do not claim DPDPA, ISO 27001, SOC 2 or other compliance based solely on these technical controls. Compliance requires organizational governance, documented processes, evidence and appropriate legal/security review.

## Routine maintenance

- Weekly: review CodeQL, npm audit, Dependabot and dependency-review findings.
- Each release: run full browser/offline/accessibility tests and inspect the production deployment smoke test.
- Monthly: review Actions secrets/environment access, dependency health, hosting quotas and backup/restore evidence (once backend data exists).
- Quarterly: review admin access, privacy retention, threat model, incident contacts and external learning links.
- On suspected credential exposure: revoke/rotate the credential, review access logs, assess impact and document remediation.
