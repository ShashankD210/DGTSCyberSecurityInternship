# Security operations and production-readiness runbook

**Current release:** Static educational demonstration only.  
**Last reviewed:** 4 December 2026.

## Implemented repository controls

- Pull-request CI runs JavaScript syntax, security-configuration, browser regression, accessibility and Pages-artifact checks.
- The separate Security Analysis workflow runs CodeQL JavaScript/TypeScript analysis, an npm audit of locked direct/transitive dependencies, and dependency review on pull requests.
- The CodeQL and dependency-audit jobs also run weekly and on demand.
- The static app remains fail-closed: browser-local login is a demonstration, Firebase cloud sync is disabled, and Firestore rules deny all reads and writes. A separate Supabase/Cloudflare Worker backend scaffold exists under `backend/`, but it is not deployed, configured or connected to the browser application.
- Production deployment is isolated behind the GitHub Actions `production` environment and requires Cloudflare environment secrets.

A workflow being present is not proof that it has passed. Review the latest run and resolve findings before release. Configure branch protection to require the applicable validation and security checks; repository settings are outside source control and must be verified by a repository administrator.

## Production identity and API gate — not yet enabled

The repository now contains a Supabase Auth/PostgreSQL + Cloudflare Worker implementation scaffold. It does not mean an external Supabase project, database migration, Auth provider, Worker route or frontend integration has been activated.

Before enabling real accounts or shared learner records:
1. Create separate Supabase staging and production projects; configure approved redirect URLs, email verification, verified recovery, anti-abuse/CAPTCHA and MFA for mentor/admin accounts.
2. Apply and test the reviewed SQL migration in staging. Verify the new-user trigger grants only the learner role.
3. Provision mentor/admin roles and mentor assignments only through a trusted operator process; never accept role fields from public signup or user-editable metadata.
4. Deploy the Worker with SUPABASE_URL, SUPABASE_ISSUER, ALLOWED_ORIGINS, and a publishable/anon key stored as a Worker secret. Never use a service-role key for normal learner requests.
5. Configure an exact origin allowlist and a rate-limit binding; verify JWT signing keys, issuer, audience, expiry and RLS behavior.
6. Test anonymous access, expired/invalid tokens, learner-to-learner access, mentor assignment boundaries, role escalation, audit immutability and deletion.
7. Require Supabase AAL2/MFA for all privileged staff workflows; do not add admin endpoints until their own server-side authorization and tests exist.
8. Integrate the frontend Auth SDK and progress sync only after staging tests and privacy approval. Keep reflections/journals local-only by default and require explicit cloud-sync consent.
9. Add export, correction, deletion, retention and tested backup/restore procedures before collecting real learner data.
10. Publish the privacy notice and complete an India DPDPA applicability/legal review with qualified counsel.

The current browser-local username/password flow remains a compatibility demo and cannot authorize API or database access. Firebase sync remains disabled; do not re-enable it or loosen Firestore deny-all rules as a shortcut.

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
