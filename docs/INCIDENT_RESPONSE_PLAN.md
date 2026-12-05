# Security and Privacy Incident Response Plan

**System:** DGTS Cybersecurity Internship learning platform  
**Status:** Draft — owner approval and contact details required  
**Scope:** Static website, Cloudflare Pages/Workers, Supabase Auth/database, GitHub repository/actions and related operator accounts.

## 1. Objectives

Provide a repeatable process to detect, triage, contain, investigate, recover from and learn from security or privacy incidents. Protect people first, preserve evidence, avoid destructive investigation and communicate verified facts only. This plan does not replace provider procedures, contracts, legal advice or statutory notification requirements.

## 2. Incident roles

| Role | Responsibility | Named person/contact |
|---|---|---|
| Incident commander | Severity, coordination, decisions and closure | To be assigned |
| Security lead | Technical triage, containment, investigation and evidence | To be assigned |
| Platform owner | Cloudflare, GitHub and deployment controls | To be assigned |
| Database/identity owner | Supabase Auth, RLS, database and credential actions | To be assigned |
| Privacy/legal lead | Impact assessment and notification obligations | To be assigned |
| Communications lead | Approved internal/external messages | To be assigned |
| Business owner | Service impact, risk acceptance and restart approval | To be assigned |

Separate incident commander and independent release approver where practical.

## 3. Severity and escalation

| Severity | Examples | Initial action |
|---|---|---|
| SEV-1 Critical | Confirmed unauthorised learner-data access, privileged account compromise, active exfiltration or widespread compromise | Immediately convene team, contain access, preserve evidence, escalate to owner and privacy/legal lead |
| SEV-2 High | Suspected cross-user access, exposed production credential, exploitable API flaw or compromised deployment workflow | Urgent triage; restrict affected feature/credential; investigate scope |
| SEV-3 Moderate | Limited availability issue, blocked attack or isolated misconfiguration without evidence of data access | Assign owner and corrective action; monitor |
| SEV-4 Low | False positive, minor policy deviation or low-impact defect | Track and review trend |

Escalate when scope, data impact or persistence is uncertain. Do not downgrade solely because logs are incomplete.

## 4. Response lifecycle

### Preparation

- Maintain current contacts for GitHub, Cloudflare, Supabase and relevant email/domain providers.
- Maintain least-privilege emergency access with MFA and controlled custody.
- Ensure logs, audit events and provider audit exports are available and retained appropriately.
- Keep backups and recovery instructions separate from production credentials.
- Exercise this plan annually and after major architecture changes.

### Detection and reporting

Potential sources include GitHub security alerts, CodeQL/dependency findings, Cloudflare logs/alerts, Supabase Auth/database logs, rate-limit spikes, user reports and unexpected account/role changes.

Record incident ID, first-observed time, reporter, affected service, indicators, environment and immediate actions. Never paste passwords, access tokens or raw learner content into tickets or chat.

### Triage

1. Assign incident ID and incident commander.
2. Determine affected environment: development, staging or production.
3. Identify assets, accounts, data categories and likely time window.
4. Establish whether confidentiality, integrity or availability is affected.
5. Preserve logs, workflow runs, commit SHAs and provider audit records.
6. Separate verified facts from hypotheses.
7. Set severity and next update time.

### Containment

Choose the narrowest safe containment that stops harm:

- Revoke or rotate exposed Cloudflare, GitHub or Supabase credentials.
- Disable compromised accounts and active sessions.
- Restrict affected Worker routes, deployment credentials or workflows.
- Pause staging/production deployment workflows if compromise is suspected.
- Restrict database access or affected feature flags.
- Preserve evidence before deleting resources where safe and lawful.

Do not rotate or delete evidence blindly. Coordinate actions with the incident commander and platform owners.

### Eradication and recovery

- Identify root cause and persistence mechanism.
- Remove malicious code/configuration and close exploited paths.
- Rebuild from reviewed source and known-good dependencies.
- Restore only from a verified backup.
- Validate authentication, RLS, cross-user isolation, logs, alerts and application behavior.
- Obtain explicit business/security approval before resuming service.
- Monitor heightened indicators after recovery.

### Post-incident review

Document timeline, impact, root cause, controls that failed/worked, decisions, communication, recovery, costs and corrective actions. Assign owners and due dates. Use blameless language.

## 5. Playbooks

### A. Suspected Supabase or learner-data exposure

1. Treat as SEV-1/SEV-2 until scope is known.
2. Restrict affected API routes or disable progress sync if safe.
3. Revoke compromised keys/sessions; do not merely hide a leaked secret in source.
4. Review Auth, database, Worker and provider audit logs for affected users, tables, queries and time window.
5. Verify RLS and service-role usage; identify whether data was read, modified or deleted.
6. Preserve evidence and determine affected data categories and people.
7. Engage privacy/legal lead to assess applicable notification and communication duties.
8. Restore only after independent authorisation and cross-user tests.

### B. Exposed GitHub or Cloudflare credential

1. Disable/revoke the credential through the provider.
2. Identify token scopes, environment, last use and affected resources.
3. Review GitHub Actions runs, deployment records and provider audit logs.
4. Rotate dependent secrets and verify no credential was copied into artifacts/logs.
5. Review workflow permissions, branch protection, environment approvals and third-party actions.
6. Re-run security scans and verify deployments from a known-good commit.

### C. Compromised GitHub Actions workflow or dependency

1. Pause affected workflows and deployments.
2. Identify compromised commit, action, package and time range.
3. Preserve workflow logs and artifacts.
4. Revoke credentials exposed to the job.
5. Pin/replace compromised action or dependency; review lockfile changes.
6. Rebuild from trusted source; generate and retain SBOM/provenance where available.
7. Review deployed artifacts and secret access.

### D. Account takeover or privilege escalation

1. Disable affected account and revoke sessions.
2. Verify role grants and mentor assignments against approved records.
3. Inspect audit events and privileged actions.
4. Reset credentials through verified provider recovery; enforce MFA.
5. Check whether learner data was accessed or altered.
6. Restore authorised roles and verify least privilege before reactivation.

### E. Service outage or data corruption

1. Confirm scope and provider status.
2. Stop unsafe writes if integrity is uncertain.
3. Preserve logs and identify last known-good state.
4. Restore to isolated environment first; validate data and application.
5. Record measured recovery time and data loss against RTO/RPO.
6. Obtain owner approval before production restoration.

## 6. Evidence and communications

Maintain a restricted incident record containing incident ID, UTC timeline, decision log, evidence references, affected systems, data categories, containment actions, approvals and corrective actions. Store evidence in an access-controlled location with integrity protection.

Communications must be factual, approved and coordinated. Do not speculate about attacker identity, impact or legal obligations. Do not publish personal data, secrets or indicators that increase risk.

## 7. Privacy and regulatory assessment

The privacy/legal lead assesses applicable contractual and legal notification requirements, timelines, recipients and content based on verified facts and qualified advice. This plan does not prescribe a statutory deadline or assert compliance with any law. Record the decision even when notification is not required.

## 8. Recovery and closure criteria

Close only when:

- Threat is contained and persistence addressed.
- Affected credentials and sessions are revoked/rotated.
- Integrity and access boundaries are verified.
- Required communications/notifications are completed or documented as not required.
- Monitoring is active and an incident owner is assigned.
- Root cause and corrective actions are recorded.
- Business, security and privacy owners approve closure.

## 9. Exercise schedule

- Tabletop 1: exposed GitHub Actions/Cloudflare credential.
- Tabletop 2: learner A can access learner B progress.
- Tabletop 3: database restore after accidental deletion.

Record participants, scenario, decisions, elapsed time, gaps and remediation owners.

## Approval required

Assign named contacts, approve escalation channels, define after-hours coverage and test provider emergency access before production activation.
