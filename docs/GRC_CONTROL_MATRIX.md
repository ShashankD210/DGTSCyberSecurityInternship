# Governance, Risk and Compliance (GRC) Control Matrix

**System:** DGTS Cybersecurity Internship learning platform  
**Assessment basis:** Repository evidence inspected through 5 December 2026  
**Status:** Draft working assessment; not an independent audit or certification.

## Purpose

This matrix translates current architecture and repository evidence into an actionable governance, risk, security and compliance baseline. Reference themes include NIST Cybersecurity Framework 2.0, ISO/IEC 27001:2022 Annex A, CIS Controls and OWASP application-security practices. This is a practical crosswalk, not a claim of conformity, certification, legal compliance or independent assurance. Validate mappings against the organisation's formally adopted scope and standards.

## Status definitions

- **Implemented in repository:** code/configuration or repeatable CI evidence exists; not proof of production operation.
- **Partial:** some control elements exist, material gaps remain.
- **Planned:** documented but not implemented or evidenced.
- **Owner action:** depends on accountable people, provider settings, contracts or operational processes.

## Control matrix

| ID | Control objective | Reference themes | Current evidence | Status | Required action / acceptance evidence |
|---|---|---|---|---|---|
| GOV-01 | Define system scope, owners and risk accountability | NIST CSF Govern; ISO 4–5 | Repository owner and implementation plan identify scope and owner actions | Partial | Name business, technical, security and privacy owners; approve system boundary and RACI |
| GOV-02 | Approve changes and releases | NIST Govern; ISO 8 | Main history, CI workflows and manual staging/production dispatch gates | Partial | Protect main; require reviews/status checks; retain release approvals and rollback decision |
| GOV-03 | Maintain security policies and review cadence | NIST Govern; ISO 5 | Security/privacy implementation documentation | Planned | Approve access, secure development, incident, backup, retention and supplier policies |
| AST-01 | Inventory assets, data and dependencies | NIST Identify; CIS inventory | Static app, Worker, Supabase migration and Cloudflare workflows documented | Partial | Maintain authoritative asset, data-flow, dependency and classification inventory |
| RSK-01 | Identify, treat and accept risks | NIST Govern/Identify; ISO 6 | Repository inspection and risk findings | Partial | Assign risk owners, due dates, residual ratings and formal acceptance |
| IAM-01 | Use managed authentication | NIST Protect/Identity; ISO 5.16 | Worker verifies Supabase JWT; frontend still uses browser-local demo login | Partial / release blocker | Integrate managed auth; test refresh/logout/recovery; ensure demo roles never authorise server data |
| IAM-02 | Enforce least privilege and server-side authorisation | NIST Protect; ISO 5.15/5.18 | Worker derives user ID from verified JWT; database RLS tests | Partial | Complete role governance, mentor assignment process, admin MFA and staging cross-user tests |
| IAM-03 | Protect privileged accounts | NIST Protect; ISO 5.17 | MFA/AAL2 for privileged staff documented as required | Owner action | Enforce MFA, periodic access review and emergency-access logging |
| DAT-01 | Minimise and classify personal data | NIST Identify/Protect; ISO 5.12 | Privacy lifecycle draft; minimal profile fields and progress envelope | Partial | Approve data inventory, purpose, lawful basis, notice and minimisation |
| DAT-02 | Protect data in transit and at rest | NIST Protect; ISO 8.24 | HTTPS provider URL validation and intended Cloudflare/Supabase design | Partial | Verify actual provider encryption, region and key-management settings |
| DAT-03 | Retain, export and delete data safely | NIST Protect; ISO 5.33/8.10 | DB cascade behavior and privacy lifecycle design documented | Partial | Execute staging export/deletion and backup-expiry tests |
| APP-01 | Validate and bound API input | OWASP ASVS; NIST Protect | Worker body/envelope/token limits, JSON media type and method validation | Implemented in repository; latest CI pending | Preserve negative tests and verify edge runtime behavior in staging |
| APP-02 | Protect API identity and session boundaries | OWASP ASVS; NIST Protect | JWT verification, JWKS refresh, rate limiting and fail-closed config | Partial | Complete managed frontend auth and live staging token/ownership tests |
| APP-03 | Protect browser/API responses | OWASP ASVS; ISO 8.23 | Pages security headers and Worker baseline headers | Partial | Review CSP exceptions; verify deployed headers and XSS regression tests |
| APP-04 | Secure dependencies and build pipeline | NIST Protect; ISO 8.8 | Locked frontend dependencies, pinned action SHAs, Wrangler pin, npm audit and CodeQL | Partial | Add SBOM/provenance, secret scanning and dependency update process |
| APP-05 | Separate environments | NIST Protect; ISO 8.31 | Separate staging/production workflows and environment references | Partial / owner action | Provision isolated staging resources; configure reviewers and distinct credentials |
| LOG-01 | Record security events without excess personal data | NIST Detect; ISO 8.15/8.16 | Metadata-only DB audit design | Partial | Define log sources, retention, access, alert thresholds and tamper protection |
| MON-01 | Detect abuse and anomalous activity | NIST Detect; CIS monitoring | Per-subject rate-limit binding and static security workflows | Partial | Configure monitoring, alert routing and incident ownership |
| IR-01 | Respond to security/privacy incidents | NIST Respond; ISO 5.24–5.28 | Sanitised error handling; response plan drafted | Planned | Name responders, approve contacts, preserve evidence and exercise plan |
| BCP-01 | Back up and restore critical data | NIST Recover; ISO 8.13/8.14 | Backup/restore listed as release gate | Planned | Configure backups, define RPO/RTO and run staging restore exercise |
| SUP-01 | Assess cloud and third-party suppliers | NIST Govern/Supply Chain; ISO 5.19–5.23 | Cloudflare, Supabase and GitHub dependencies documented | Partial | Review DPA, subprocessors, region, breach terms, access and exit/export |
| PRV-01 | Meet applicable privacy obligations | NIST Govern/Protect; ISO 5.34 | India DPDPA applicability review identified as owner/legal action | Owner action | Obtain qualified legal review; approve notice, rights, retention and grievance process |
| REL-01 | Authorise deployment only after acceptance | NIST Govern/Recover; ISO 8 | Main pushes validate; staging and production require manual approval inputs | Partial | Complete staging acceptance, protected environments and rollback test |

## Release-blocking controls

Real learner accounts and sensitive information must remain disabled until all of the following are evidenced:

1. Managed frontend authentication; browser-local sessions and roles are demonstration-only.
2. Verified staging integration of frontend, Worker, Supabase Auth and database.
3. Cross-user and role-escalation denial in staging.
4. Approved privacy notice, purpose, retention, export/deletion and legal review.
5. Privileged-user MFA and controlled role provisioning.
6. Monitoring, incident response, backup and restore evidence.
7. Approved release review and rollback plan.

## Framework crosswalk

| Framework | Relevant themes | Intended use |
|---|---|---|
| NIST CSF 2.0 | Govern, Identify, Protect, Detect, Respond, Recover | Organise governance, safeguards and operational readiness |
| ISO/IEC 27001:2022 | Clauses 4–10 and Annex A | Identify ISMS topics needing scope, ownership, evidence and risk treatment |
| CIS Controls | Inventory, access, data protection, secure configuration, logging and response | Prioritise practical technical and operational safeguards |
| OWASP ASVS / Top 10 | Authentication, access control, input validation, configuration and logging | Guide web/API verification and regression testing |

## Review and approval

- Matrix owner: system owner to be named
- Security reviewer: to be assigned
- Privacy/legal reviewer: to be assigned
- Evidence review date: 5 December 2026
- Approval state: Draft — not formally approved
