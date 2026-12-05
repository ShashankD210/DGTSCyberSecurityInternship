# Staging and production rollback and recovery runbook

## Purpose and safety boundary

This runbook describes an operator-controlled recovery process for Cloudflare Pages and the Cloudflare Worker. It is not an automated rollback and does not authorize a deployment, database change, or production action. Use the protected GitHub environment and the provider's current deployment/version history. Have a second reviewer for production recovery where the account supports it.

Do not use a rollback as a substitute for investigating a security incident. If credentials, signing keys, learner data, or authorization controls may be compromised, contain the incident first: disable affected credentials/sessions, restrict access, preserve evidence, and follow [the incident response plan](INCIDENT_RESPONSE_PLAN.md).

## Recovery principles

1. Identify the affected service and exact environment: staging or production.
2. Record the current deployed commit, Pages deployment ID/URL, Worker version/deployment ID, timestamp, symptoms, and relevant GitHub Actions run.
3. Select only a previously successful, reviewed release for the same environment. Never copy a staging deployment into production or vice versa.
4. Prefer restoring a known-good application version while preserving the current environment's required secrets, bindings, routes, and variables.
5. Do not roll back database migrations or delete data unless a separately reviewed recovery plan explicitly covers it.
6. Verify the recovered service with the same health, route, security-header, authentication, authorization and data-isolation checks that apply to the environment.
7. Record the incident/change, approvals, evidence, outcome and follow-up corrective action.

## Before any rollback

- [ ] Confirm the incident commander/service owner and the environment.
- [ ] Stop or pause further releases using the repository's normal release controls; do not make ad-hoc workflow or environment changes without recording them.
- [ ] Capture current deployment/version identifiers and GitHub Actions run links.
- [ ] Identify the last known-good deployment for the same environment and confirm its source commit and successful validation.
- [ ] Check whether the incident includes a database schema/data change, secret rotation, identity-provider change, or incompatible API contract.
- [ ] Preserve relevant logs and evidence without copying tokens, passwords, personal data, or learner progress into tickets.
- [ ] Obtain the environment owner's explicit approval before a production rollback.

If no known-good deployment can be identified, or the previous version is incompatible with the current database or provider configuration, stop and prepare a reviewed forward-fix/recovery plan instead.

## Cloudflare Pages recovery

Pages deployments are immutable deployment snapshots. Use the Cloudflare dashboard for the correct account and Pages project:

1. Open Workers & Pages, select the exact Pages project, and open its deployment history.
2. Confirm the environment/branch and identify the last known-good deployment. Check its commit SHA, branch, deployment time and build status.
3. Use the dashboard's rollback action for that deployment if available for the project. Review the target carefully before confirming.
4. If rollback is unavailable, redeploy the exact previously reviewed commit through the repository's validated workflow after confirming the artifact and approval path. Do not upload an arbitrary local build.
5. Confirm the active production or staging deployment points to the intended release.
6. Run the Pages route and security-header verification against the environment URL. Confirm index.html, login/landing routes, redirects, CSP and other security headers, and static assets.
7. Check browser console/network behavior and the application's critical learning flows. Ensure no private API responses are cached.

The existing Pages workflows build and validate artifacts; the production workflow requires a manual dispatch from main, approve_production_deploy=true, the protected production environment and Cloudflare credentials. The staging workflow is separately manual and requires approve_staging_deploy=true plus an existing staging project. A rollback must not bypass those controls.

## Cloudflare Worker recovery

Worker code rollback is separate from Pages recovery. In the Cloudflare dashboard:

1. Open Workers & Pages, select the exact Worker (cyber-internship-api for the base environment or cyber-internship-api-staging for staging), and inspect its deployment/version history.
2. Confirm the target version belongs to the same Worker and environment and corresponds to a reviewed known-good source commit.
3. Review the version's configuration and compatibility with current bindings, routes, environment variables, rate-limit namespace and Supabase issuer/project.
4. Use the dashboard's version/deployment rollback action if available, and record the selected version identifier and operator.
5. Do not assume code rollback restores secrets or external provider state. Verify the active SUPABASE_ANON_KEY secret, API_RATE_LIMITER binding, issuer, allowed origins, Worker route and environment-specific Supabase URL independently. Never expose secret values in evidence.
6. Run the staging smoke and authenticated acceptance workflow for staging after the rollback. For production, run approved production health/authentication checks and verify logs/monitoring; do not run staging test accounts or staging URLs against production.
7. Confirm anonymous requests remain denied, valid users can access only their own data, cross-user access is denied, and progress lifecycle behavior remains correct.

If a secret or signing key is suspected compromised, rotate/revoke it through the provider's secret-management controls; rolling back Worker code does not remediate compromised credentials.

## Database and migration recovery

The staging migration workflow is separate from Worker deployment. A Worker rollback does not reverse a Supabase/PostgreSQL migration.

- Stop writes or place the affected feature into a safe maintenance mode only through an approved operational procedure.
- Preserve a database backup/snapshot and record its timestamp and recovery point before any restore.
- Review the exact migration, schema state, data impact, foreign keys, RLS policies, grants and audit evidence.
- Prefer a forward corrective migration for additive or compatible schema changes.
- Restore a backup only with explicit owner approval and a reviewed recovery-point objective; understand that restore can discard writes made after the snapshot.
- Validate schema, grants, RLS policies, triggers, role boundaries and learner A/B isolation after recovery.
- Record data loss/replay requirements and communicate impact through the approved incident process.

There is currently no automated database rollback in the repository workflows. Do not execute destructive SQL or reverse migrations based solely on this runbook.

## Post-recovery acceptance checklist

- [ ] The active deployment/version and source commit are recorded.
- [ ] Correct environment, domain, routes and provider resources are confirmed.
- [ ] Pages routes and security headers pass.
- [ ] Worker health endpoint returns the expected service identity and API version.
- [ ] Anonymous access to protected endpoints is rejected.
- [ ] Authenticated profile and progress operations succeed for an authorized test account.
- [ ] Cross-account access is denied; client-supplied learner identity cannot override token identity.
- [ ] Rate limiting, CORS, no-store behavior and sanitized errors remain effective.
- [ ] No secrets, tokens or personal/learner data were exposed in logs or evidence.
- [ ] Monitoring/logs show service recovery and no continuing error spike.
- [ ] Owner accepts recovery and authorizes resumption of releases.

For staging, retain the redacted acceptance evidence artifact produced by the Worker staging workflow. For production, retain approved deployment evidence and incident/change records under the organization's retention policy. Do not treat a successful HTTP health check alone as full recovery.

## Recovery record template

Record the following in the approved change/incident system:

- Incident/change reference:
- Environment and affected service:
- Start/end time (UTC):
- Detected impact and affected functions:
- Last known-good commit and deployment/version ID:
- Failed deployment/version ID:
- Rollback/recovery action and operator:
- Approver(s):
- Database/schema impact and backup reference (no credentials):
- Verification results and evidence links:
- Data loss/replay assessment:
- Customer/learner communications, if applicable:
- Root cause, corrective action owner and due date:

## Current limitations

- No live staging or production rollback has been rehearsed or verified by this repository change.
- Cloudflare account access, deployment history, provider resources, secrets, backups and monitoring are external prerequisites and have not been verified here.
- Recovery time objective (RTO), recovery point objective (RPO), backup retention and restore cadence still require owner approval and operational testing.
- This runbook is an operational procedure draft; it is not evidence of disaster-recovery capability or regulatory compliance.
