# Security, Privacy and Operational Risk Register

**System:** DGTS Cybersecurity Internship learning platform  
**Assessment date:** 5 December 2026  
**Status:** Working register; risk acceptance requires named owner approval.

## Rating method

Likelihood and impact use a 1–5 scale. Inherent score = likelihood × impact. Bands: 1–4 Low, 5–9 Moderate, 10–16 High, 17–25 Critical. Residual ratings are provisional estimates after repository controls; they are not measured operating risk.

## Risks and treatment

| ID | Risk statement / cause | Impact | Inherent | Existing treatment / evidence | Residual | Required treatment / acceptance | Owner |
|---|---|---|---:|---|---|---|---|
| R-01 | Browser-local authentication and client-side roles are mistaken for trusted identity/authorization | Impersonation, role bypass, learner data exposure if server features enabled | 5×5 Critical | UI warning; Worker independently validates managed JWT; cloud sync disabled | High | Integrate managed auth; remove local role trust for protected operations; prove local session denied by API | Product + Security |
| R-02 | Frontend, Worker and Supabase are not proven integrated in live staging | Broken boundaries, data loss or untested misconfiguration | 4×5 Critical | Staging workflow and runbooks documented | High | Provision isolated staging; test two dedicated learners; retain deployment SHA and acceptance report | Platform |
| R-03 | Incorrect RLS or grants permit cross-user or privileged access | Learner confidentiality/integrity breach | 3×5 High | Migration and disposable PostgreSQL RLS tests passed on earlier commit | Moderate | Run live staging cross-user/role matrix and inspect actual grants/policies | Database owner |
| R-04 | Privileged staff accounts lack enforced MFA/AAL2 or role lifecycle governance | Administrative takeover | 3×5 High | MFA and controlled role provisioning documented | High | Enforce MFA, periodic access review, two-person approval and emergency access log | Identity owner |
| R-05 | Learner data collected before purpose, notice, retention and deletion are approved | Privacy/legal exposure and loss of trust | 4×5 Critical | Privacy lifecycle draft; cloud sync disabled | High | Complete qualified legal review; approve notice, purpose, data map, retention and deletion | Privacy owner |
| R-06 | Provider credentials/resources are mis-scoped or reused across environments | Staging compromise impacts production | 3×5 High | Separate workflows and environment secret references | Moderate | Distinct least-privilege tokens; reviewers and branch restrictions; test environment isolation | Platform |
| R-07 | Missing backups or untested restore makes recovery impossible | Outage or permanent data loss | 3×5 High | Backup/restore listed as release gate | High | Configure encrypted backups; define RPO/RTO; complete restore exercise | Operations |
| R-08 | Security events are not monitored or escalated | Attacks remain undetected | 4×4 High | Rate limiting, sanitised errors, metadata audit design | High | Configure central logs, alerting, retention, access and incident owner | Security operations |
| R-09 | Vulnerable/compromised dependency or action enters build pipeline | Supply-chain compromise or malicious artifact | 3×5 High | Locked frontend dependencies, pinned action SHAs, Wrangler pin, npm audit and CodeQL | Moderate | Add SBOM/provenance, secret scanning and dependency update process; verify CI | DevSecOps |
| R-10 | Reflections, journals or capstone content stored without safeguards | Sensitive personal information exposure | 3×4 High | Browser-local storage by default; cloud sync disabled | Moderate | Classify fields; minimise collection; keep sensitive notes local unless separately approved | Product + Privacy |
| R-11 | Browser local storage read by injected script or shared-device user | Confidentiality loss of local progress/notes | 4×3 High | CSP/security headers; export/delete functions | Moderate | Document shared-device risk; strengthen XSS tests; consider local clear-on-logout | AppSec |
| R-12 | CI success interpreted as deployment or compliance proof | Premature release and false assurance | 3×4 High | Docs distinguish CI, staging and compliance; manual deployment gates | Low–Moderate | Maintain evidence register and release checklist with independent review | Release owner |
| R-13 | Cloud/email supplier terms or regions do not meet business/privacy needs | Contract, residency, availability or incident-response gaps | 3×4 High | Providers identified in architecture docs | Moderate | Supplier due diligence, DPA/subprocessor, region and exit/export review | Procurement + Privacy |
| R-14 | Single hosting/provider account has no recovery plan | Service outage and operational disruption | 3×3 Moderate | Static artifact build and versioned repository | Moderate | Define DNS/hosting recovery, artifact retention and account recovery | Operations |

## Immediate treatment priorities

1. R-01 and R-02: do not onboard real learner accounts until managed authentication and staging integration are proven.
2. R-03 and R-04: verify actual staging RLS and privileged MFA, not only migration design.
3. R-05 and R-07: approve privacy lifecycle and prove deletion/restore before persistent personal data.
4. R-06 and R-09: complete environment protections and supply-chain evidence.
5. R-08: establish monitoring and incident escalation before production.

## Risk acceptance record

Acceptance must identify risk ID, business rationale, compensating controls, residual rating, approver, expiry/review date and conditions that invalidate acceptance. Critical risks involving untrusted identity, cross-user access, missing privacy basis or absent recovery controls should not be accepted merely to accelerate release.

| Risk ID | Decision (treat/transfer/avoid/accept) | Approver | Expiry | Conditions / rationale |
|---|---|---|---|---|
| None recorded | No risk acceptance recorded | — | — | — |

## Review cadence

Review at each release gate, after material architecture changes, after incidents and at least quarterly while preparing the service for real learner data.
