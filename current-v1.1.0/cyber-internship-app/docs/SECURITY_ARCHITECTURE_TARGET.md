# Target security architecture and control baseline

**Status:** Recommended baseline; Phase 2 controls are design requirements, not implemented controls.  
**Scope:** Cyber Internship Companion, hosting pipeline and future learner data service.  
**Review date:** 4 December 2026

## 1. Security objectives
- Protect confidentiality and integrity of learner records.
- Prevent cross-learner access and privilege escalation.
- Prevent browser-side tampering from granting privileges.
- Protect source, build pipeline and deployment credentials.
- Minimize personal data collection and retention.
- Maintain availability within understood provider quotas.
- Keep intentionally vulnerable practice labs isolated from production.

## 2. Data classification

| Data | Classification | Handling |
|---|---|---|
| Public curriculum and static pages | Public | Version control, integrity and content review |
| Learner progress and quiz outcomes | Internal / personal | Local-only in Phase 1; owner-scoped storage in Phase 2 |
| Learner name, email, portfolio URL | Personal | Collect only when necessary; restrict access and define retention |
| Journal, reflections, capstone drafts | Confidential | Do not collect in Phase 1; private storage if introduced |
| Passwords, tokens, API keys, real target IPs | Restricted | Never put in app notes; secrets only in approved secret stores |
| Security/audit logs | Internal / potentially personal | Minimize fields, restrict access, define retention |

Do not collect sensitive personal data or real secrets in the current demonstration app. Before collecting personal data, define the privacy notice, purpose, retention, deletion and user-rights processes.

## 3. Trust boundaries
1. Browser ↔ static host: untrusted client; HTTPS and secure response headers.
2. Browser ↔ identity provider: provider-managed authentication; validate token handling.
3. Browser ↔ API: every request untrusted; verify JWT and validate input.
4. API ↔ database: trusted service identity, least-privilege DB role and RLS.
5. CI ↔ deployment provider: narrowly scoped credentials and protected environments.
6. App ↔ external learning sites: outbound links only; never auto-execute downloaded content.

## 4. STRIDE threat model

| Threat | Example | Primary mitigation |
|---|---|---|
| Spoofing | Forged browser session or stolen account | Managed Auth, MFA for staff/admin, session lifecycle and rate limits |
| Tampering | Learner edits role or score in localStorage | Server-side authorization; authoritative scores stored server-side |
| Repudiation | Admin modifies learner record without trace | Actor/action/target/time/request ID/outcome audit events |
| Information disclosure | IDOR exposes another learner's progress | RLS, object-level authorization, owner checks, private buckets |
| Denial of service | Signup/API abuse | Edge rate limiting, Turnstile with server verification, request limits |
| Elevation of privilege | Public signup selects admin role | No client-selected role; trusted role grants, step-up auth and audit |

## 5. Controls by phase

### Phase 1 — current static demo
- Keep Firestore deny-all and cloud sync disabled until identity and ownership tests pass.
- Do not treat browser PBKDF2, localStorage/sessionStorage or client-side roles as production authentication/authorization.
- Do not store real user records, credentials, tokens, secrets or confidential reports.
- Enforce HTTPS and verify response headers on the actual deployment.
- Use a restrictive CSP; avoid `unsafe-inline`, `unsafe-eval`, wildcard origins and unnecessary third-party scripts.
- Keep service-worker cache scope narrow; never cache private API responses.
- Render untrusted text with `textContent`; sanitize any rich text with a vetted sanitizer.
- Use `rel="noopener noreferrer"` for external links opened in new tabs.
- Publish vulnerability disclosure and demo/privacy notices.

### Phase 2 — production identity and API

**Authentication**
- Use managed OIDC identity (proposed prototype: Supabase Auth).
- Use provider-managed email verification and password reset; no username-only reset.
- Require MFA for administrator and mentor accounts.
- Follow provider guidance for secure session storage; never expose service-role or signing secrets in frontend code.
- Revoke sessions on password/role change or suspected compromise.

**Authorization**
- Deny by default.
- Grant roles only through trusted admin workflows; never accept role claims from public signup.
- Verify JWT signature, issuer, audience, expiry and allowed algorithm.
- Enforce permissions on every API endpoint and at the database row level.
- Use RLS with `auth.uid()` ownership checks and explicit role/tenant membership checks.
- Test horizontal access (learner A → learner B), vertical access (learner → mentor/admin) and anonymous access.
- Require step-up authentication for high-impact administrator actions.

**API and input handling**
- Validate request bodies against strict schemas; reject unexpected fields where appropriate.
- Apply request/body/pagination limits, rate limits and safe error messages.
- Use parameterized SQL; never concatenate user input into SQL.
- Apply CSRF protection when cookie-based sessions are used; restrict CORS to explicit origins.
- Verify Turnstile tokens server-side; a client widget result alone is not proof.
- Use idempotency keys for retried state-changing operations.

**Data and audit**
- Use migrations, constraints and least-privilege database roles.
- Keep audit events append-only for application roles; record actor, action, target, UTC timestamp, request ID and outcome.
- Never log passwords, access/refresh tokens, API keys, private notes or full sensitive request bodies.
- Define export, deletion and retention; test database restore.
- Use provider-managed encryption in transit/at rest; assess field-level encryption for highly sensitive data.

**Uploads (only if required)**
- Private bucket, random object keys and short-lived signed URLs.
- Enforce allowlisted file types, content inspection and size limits; scan for malware.
- Never serve user uploads as active same-origin HTML or JavaScript.

## 6. HTTP security headers

Starting baseline; adjust after testing all routes and resources:

```text
Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; upgrade-insecure-requests
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Strict-Transport-Security: max-age=31536000
```

This is not a drop-in policy. Add only exact required auth/API origins and test with CSP reporting before enforcement. Enable HSTS only after HTTPS is confirmed for every covered hostname; use `includeSubDomains` only if all subdomains are HTTPS-ready. `frame-ancestors` and HSTS must be delivered as response headers, not meta tags.

## 7. CI/CD and supply-chain controls
- Protect `main`; require reviewed PRs and passing required checks.
- Set GitHub Actions permissions to least privilege; default to `contents: read`.
- Pin third-party Actions to full commit SHAs and review updates.
- Never expose deployment secrets to untrusted fork PR code.
- Separate preview and production environments; only protected `main` deploys production.
- Run syntax, HTML, browser, offline, accessibility, dependency and secret scanning.
- Generate an SBOM and scan dependencies on a schedule.
- Store credentials in provider/GitHub secret stores; rotate after suspected exposure.
- Verify deployed commit, response headers and smoke tests after each release.
- Maintain rollback instructions and a known-good release artifact.

## 8. Security acceptance tests

| Test | Expected result |
|---|---|
| Anonymous request to protected API | 401 / denied |
| Learner requests another learner's record | 403 / no data |
| Signup submits `role=admin` | Ignored/rejected; no privilege |
| Learner calls admin endpoint directly | 403 / denied |
| Expired, malformed or wrong-audience JWT | Rejected |
| SQL injection payload | Treated as data; no query alteration |
| Missing/invalid Turnstile token | Protected flow rejected |
| Executable or oversized upload | Rejected |
| Static response headers | Match approved CSP/security baseline |
| Secret scan | No credentials/private keys |
| Backup restore exercise | Data restored and integrity checked |

## 9. Operations and compliance
- Monitor failed sign-ins, authorization denials, rate limits, unusual admin actions and quota use.
- Maintain incident handling: triage, containment, evidence preservation, credential rotation, required notifications, recovery and lessons learned.
- Keep dependencies and runtimes supported; review access quarterly.
- Review free-tier limits monthly and before launch.
- Do not claim ISO 27001, SOC 2, DPDPA or other compliance from technical controls alone. Compliance also requires governance, lawful processing, documented procedures, evidence and assessment.

## 10. Release gate
The app is not production-ready for real accounts until managed authentication, server-side authorization, RLS, security tests, privacy documentation, backup/restore and incident response are implemented and reviewed. Current local login remains demonstration-only.
