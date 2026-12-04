# Privacy and learner data lifecycle baseline

This document is an implementation checklist, not a privacy notice or legal opinion.

## Data minimization

| Category | Default handling | Proposed retention |
|---|---|---|
| Public curriculum | Public static content | Repository retention |
| Account identifier | Managed identity provider | Account lifetime, subject to deletion obligations |
| Display name | Optional, max 80 characters | Account lifetime |
| Progress and quiz state | Local-only until cloud sync opt-in; proposed API writes require a versioned, bounded JSON envelope | Define before launch |
| Journals, reflections, capstone drafts | Do not sync by default | Local-only unless a separate informed choice is approved |
| Audit metadata | Actor, action, target and timestamp only | Define based on security and legal needs |
| Credentials/tokens/secrets | Never stored in app progress or logs | Not applicable; never collect |

## Required operating procedures

1. Publish a clear privacy notice before collecting account or learner information.
2. Document purposes, lawful basis, fields, vendors/subprocessors, hosting region and cross-border transfers.
3. Provide an accessible contact/grievance route and process for access, correction, export and deletion requests.
4. Define retention periods for active accounts, inactive accounts, audit records and backups.
5. Test account deletion cascades and backup expiry; document exceptions for legally required records.
6. Restrict mentor access to explicitly assigned learners; review assignments and privileged accounts regularly.
7. Log security-relevant metadata only. Never log passwords, bearer tokens, progress content, private notes or full request bodies.
8. Maintain incident triage, containment, credential rotation, evidence preservation, communications and post-incident review.
9. Test backup restoration and record measured recovery time and data loss window.
10. Complete a DPDPA applicability and legal review with qualified counsel before launch.

No compliance certification or legal conclusion is implied by this checklist.
