# Target solution architecture

**Application:** Cyber Internship Companion  
**Status:** Phase 2 repository scaffold implemented; external services are not provisioned, deployed or connected. The current learner-facing release remains static-only.  
**Decision date:** 4 December 2026

## 1. Principles
- Keep curriculum content static, cacheable and version-controlled.
- Do not add a backend until a real requirement needs accounts, shared progress or mentor workflows.
- Treat browser values, roles, routes and local storage as untrusted.
- Enforce identity, authorization and data ownership at trusted service/database boundaries.
- Apply least privilege, auditability, portability and privacy by design.
- Free-tier quotas are not security controls or uptime guarantees.

## 2. Current-state architecture

```mermaid
flowchart TB
  U[Learner browser] -->|HTTPS GET| H[Static host / CDN]
  H --> P[Landing, login and app pages]
  P --> JS[JavaScript, CSS and static curriculum]
  JS <--> LS[(Browser localStorage / sessionStorage)]
  JS --> X[External learning resources]
  GH[GitHub repository] --> CI[GitHub Actions validation]
  CI --> HOST[Approved static deployment]
  FIRE[Firestore] -. disabled; deny-all rules .-> NONE[No cloud data access]
```

Current facts:
- Learner progress remains in the browser and can be exported/imported.
- Browser-local login is demo-only, not a trusted identity provider.
- Client-side roles and session storage can be modified by the user.
- Firebase sync is disabled and Firestore rules deny all access.
- There is no active/deployed trusted application API or server-side role enforcement in the current learner-facing release.
- Do not enter real personal, confidential, credential or regulated data.

## 3. Phase 1 hosting architecture

```mermaid
flowchart LR
  DEV[Maintainer] --> PR[GitHub pull request]
  PR --> CI[Actions: syntax, HTML, browser and security checks]
  CI --> REVIEW[Human review + required checks]
  REVIEW --> MAIN[Protected main branch]
  MAIN --> CF[Cloudflare Pages Free]
  CF --> CDN[HTTPS edge delivery]
  CDN --> APP[Browser app / PWA]
  APP <--> LOCAL[(Local progress store)]
```

Cloudflare Pages is a static host in this phase. It does not make browser-local authentication secure and does not provide a database by itself. Label the application as a learning demonstration until Phase 2 is implemented.

## 4. Phase 2 target (only when cloud accounts are required)

```mermaid
flowchart TB
  B[Learner / mentor browser] --> EDGE[Cloudflare TLS, CDN, edge controls]
  EDGE --> WEB[Static web application]
  B --> AUTH[Supabase Auth]
  B -->|signed JWT| API[Cloudflare Worker API]
  TURN[Turnstile] -->|server-side token verification| API
  API --> VAL[JWT verification, schema validation, RBAC]
  VAL --> DB[(Supabase PostgreSQL + RLS)]
  API --> AUDIT[(Append-only audit events)]
  API -. optional signed URLs .-> FILES[(Private object storage)]
```

- **Identity:** Supabase Auth issues signed tokens. API validates signature, issuer, audience, expiry and allowed algorithm using trusted JWKS metadata. Never trust a user ID or role supplied only in a request body.
- **Authorization:** Roles and memberships are granted through trusted administration. Enforce access at every API endpoint and through PostgreSQL RLS. Keep service-role credentials server-side only.
- **Database:** PostgreSQL stores accounts, enrolments, progress, assessments and audit events. Use migrations, constraints, indexes and RLS. Separate test and production projects when moving beyond experimentation.
- **Files:** Add private object storage only when needed. Use random object keys, MIME/size validation, malware scanning where appropriate and short-lived signed URLs.

## 5. Phase 2 implementation status

Implemented in the repository under `backend/`:
- Cloudflare Worker API foundation with asymmetric RS256/ES256 Supabase JWT verification, issuer/audience/expiry checks, strict CORS allowlist, bounded progress payloads and owner-derived identity.
- Supabase PostgreSQL migration for learner-only signup defaults, profiles, roles, mentor assignments, owner-scoped progress, RLS policies and metadata-only audit triggers.
- Automated Worker tests and a dedicated GitHub Actions validation workflow.
- Setup, activation, privacy, retention and recovery runbooks.

Not yet implemented or activated: Supabase project/Auth configuration, actual migration execution, staging RLS integration tests, Cloudflare Worker deployment/custom domain, frontend managed-auth UI, opt-in progress synchronization, admin/mentor API endpoints, operational backups and production monitoring. Do not treat the scaffold as a live production service.

## 6. Repository structure — target

Adopt incrementally; do not move files just for cosmetic consistency.

```text
DGTSCyberSecurityInternship/
├── .github/workflows/             # CI, security checks, gated deployment
├── current-v1.1.0/
│   ├── cyber-internship-app/
│   │   ├── landing.html
│   │   ├── login.html
│   │   ├── index.html
│   │   ├── assets/                # UI, styles, browser adapters
│   │   ├── content/               # Public curriculum JSON
│   │   ├── scripts/               # Build/content tooling
│   │   ├── tests/                 # Browser and offline suites
│   │   └── docs/                  # Architecture, security, operations
│   └── hosted/                    # Generated artifact; do not hand-edit
├── backend/                       # Phase 2 only
│   ├── worker/src/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   └── index.ts
│   ├── database/
│   │   ├── migrations/
│   │   ├── policies/
│   │   └── seed/
│   └── contracts/                 # OpenAPI and shared schemas
├── infrastructure/                # Templates only; never secrets
├── docs/                          # Decision records and runbooks
└── README.md
```

## 7. Data flows and required controls

| Flow | Source → destination | Required control |
|---|---|---|
| Static content | Git → CI → Pages | PR review, reproducible build, integrity checks |
| Sign-in | Browser → identity provider | HTTPS, provider-managed flow, rate limits, staff MFA |
| API request | Browser → Worker | JWT validation, schema validation, request-size limits |
| Progress update | API → PostgreSQL | RLS, owner checks, transaction, idempotency |
| Admin action | Admin UI → API → DB | Server-side role check, step-up auth, audit event |
| File upload | Browser → signed URL → private bucket | Short expiry, type/size allowlist, scanning |
| Audit | Trusted service → audit store | Append-only permissions; never log secrets/tokens |

## 8. Availability and recovery
- Keep Git history and tagged releases for source recovery.
- Schedule database exports/backups before accepting important learner records; test restore, not just backup creation.
- Keep static curriculum usable during API outages and preserve unsynced local work.
- Free-tier services may pause, throttle or reject requests at quotas. Define a budget and migration trigger.
- Do not promise RPO, RTO or SLA values until measured and contractually supported.

## 9. Decision
Deploy the existing static app to Cloudflare Pages. Do not build Phase 2 as part of a hosting-only change. Add Supabase Auth/Postgres and a Worker API only when cross-device accounts, mentor workflows or centralized records are approved requirements.
