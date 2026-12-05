# DGTSCyberSecurityInternship

**Cyber Internship Companion** — a free, self-paced cybersecurity internship learning application maintained by Datta Guru Tech Solution.

## Current project status

- The application is a static HTML/CSS/JavaScript learning app.
- Learner progress is stored locally in the browser and can be exported/imported.
- Browser-local login is a demonstration-only compatibility layer; it is not production authentication.
- Firebase cloud sync is disabled. Firestore rules deny all access.
- A Cloudflare Worker API and Supabase PostgreSQL/RLS migration foundation now exist in `backend/`; they are not deployed or connected to the browser app. A dormant, opt-in browser API transport is present in `current-v1.1.0/cyber-internship-app/assets/api-client.js`; it accepts an in-memory token getter and does not persist credentials. It is not activated until managed Auth, API origin/CSP and explicit cloud-sync consent are configured.
- No production identity provider, active API, or shared learner database is configured.
- Do not enter real personal, confidential, credential or regulated data in the demo.

## Recommended zero-cost hosting

**Recommended primary host: Cloudflare Pages Free.** Connect the private GitHub repository using Git integration, configure `main` as the production branch, and enable preview deployments for pull requests. Keep GitHub Pages as a fallback until Cloudflare deployment and acceptance checks are completed.

Cloudflare Pages is appropriate for the current static application. Static asset requests are free and unlimited under the current Pages plan; the Free plan has build concurrency and monthly build limits. Free-tier limits and terms can change. A custom domain name may still cost money.

A Cloudflare Pages deployment has not yet been verified. GitHub Actions requires account-scoped Cloudflare secrets before it can deploy. Do not describe the site as production-hosted until the live smoke test passes.

See [Hosting decision and deployment settings](PLATFORM_RECOMMENDATION.md).

Staging Pages deployment is a separate manual workflow. It requires an explicit approval input and a pre-provisioned staging Pages project. See [Staging deployment runbook](docs/STAGING_DEPLOYMENT_RUNBOOK.md). Ordinary pushes to `main` do not deploy either staging or production.

## Security maintenance

- [Security policy and private vulnerability reporting](SECURITY.md)
- [Software bill of materials and supply-chain assurance](docs/SOFTWARE_SUPPLY_CHAIN_ASSURANCE.md)
- [Release integrity and GitHub repository protection](docs/RELEASE_INTEGRITY_AND_REPOSITORY_PROTECTION.md)
- Dependabot is configured to propose weekly npm and GitHub Actions dependency updates (`.github/dependabot.yml`). Review and test updates before merging.
- Pushes to `main` run validation only. Production Pages deployment requires a manual workflow dispatch from `main` with `approve_production_deploy=true`, plus the protected GitHub Actions `production` environment and its environment-scoped Cloudflare secrets. Staging deployment remains a separate, owner-approved workflow.


## Production backend foundation

- [Backend implementation and activation runbook](docs/PRODUCTION_BACKEND_IMPLEMENTATION.md)
- [Frontend authenticated API transport foundation](docs/FRONTEND_API_TRANSPORT.md)
- [Worker API and Supabase database foundation](backend/README.md)
- [Privacy and learner data lifecycle checklist](docs/PRIVACY_DATA_LIFECYCLE.md)
- [GRC control matrix](docs/GRC_CONTROL_MATRIX.md)
- [IT audit evidence register](docs/IT_AUDIT_EVIDENCE_REGISTER.md)
- [Security, privacy and operational risk register](docs/RISK_REGISTER.md)
- [Staging and production rollback and recovery runbook](docs/ROLLBACK_AND_RECOVERY_RUNBOOK.md)
- [Security and privacy incident response plan](docs/INCIDENT_RESPONSE_PLAN.md)
- [Supabase database migration and staging setup](backend/database/README.md)

The API verifies asymmetric Supabase Auth JWTs and forwards the user token to PostgreSQL RLS. The database baseline includes learner-only signup, owner-scoped progress, trusted mentor assignments and metadata-only audit events. It is a scaffold, not a live service; Firebase sync and the browser demo login remain disabled for real accounts.

## Architecture and security

- [Target solution architecture](current-v1.1.0/cyber-internship-app/docs/ARCHITECTURE_TARGET.md)
- [Target security architecture and acceptance tests](current-v1.1.0/cyber-internship-app/docs/SECURITY_ARCHITECTURE_TARGET.md)
- [Current security architecture and limitations](current-v1.1.0/cyber-internship-app/docs/SECURITY_ARCHITECTURE.md)
- [Authentication remediation notes](current-v1.1.0/cyber-internship-app/docs/AUTHENTICATION_REMEDIATION.md)
- [Firebase setup and secure future design](FIREBASE_SETUP.md)

## Repository layout

```text
DGTSCyberSecurityInternship/
├── .github/workflows/                 # CI validation and deployment workflow
├── .github/dependabot.yml             # Automated dependency update schedule
├── backend/                            # Worker API and Supabase SQL migration foundation
├── docs/                               # Production backend and privacy runbooks
├── SECURITY.md                        # Vulnerability reporting policy
├── PLATFORM_RECOMMENDATION.md         # Hosting decision and cutover checklist
├── FIREBASE_SETUP.md                 # Cloud sync is disabled; future secure design
├── current-v1.1.0/
│   ├── cyber-internship-app/
│   │   ├── landing.html
│   │   ├── login.html
│   │   ├── index.html
│   │   ├── assets/                    # Browser application, styles and adapters
│   │   ├── content/                   # Curriculum data
│   │   ├── scripts/                   # Build and content utilities
│   │   ├── tests/                     # Browser regression suites
│   │   └── docs/                      # Architecture, security and operations
│   └── hosted/                        # Generated single-file artifact
└── docs/                              # Root project documentation (where present)
```

## Run locally

```bash
cd current-v1.1.0/cyber-internship-app
python3 -m http.server 8080
```

Open `http://localhost:8080/landing.html` or `http://localhost:8080/login.html`.

## Test and build

```bash
cd current-v1.1.0/cyber-internship-app
npm ci
npx playwright install chromium
npm run test:all
npm run build:pages
npm run build:hosted
```

Only report tests as passed when the corresponding CI run is complete and successful. The production workflow also runs a live post-deployment smoke test for key routes and security response headers.

## Release policy

1. Follow the repository owner's currently authorised change process; direct commits to `main` are permitted only when explicitly authorised.
2. Require relevant syntax, HTML, browser, backend, database and security checks to pass.
3. Ordinary pushes validate only; staging and production deployments require separate explicit approval.
4. Verify deployed commit, response headers, routes, PWA/offline behavior and rollback.
5. Do not enable cloud sync or collect real learner records until managed authentication, server-side authorization, database row-level security, privacy processes and backup/restore are implemented and tested.

## Automated security operations

The [Security Analysis workflow](.github/workflows/security.yml) runs CodeQL JavaScript/TypeScript analysis, audits locked npm dependencies for high/critical advisories, reviews dependency changes in pull requests, and repeats scheduled checks weekly. See [Security operations and production-readiness runbook](SECURITY_OPERATIONS.md) for release gates and account-owner configuration steps.

## Staging backend deployment

The Worker API has a separate manual-only staging workflow with an explicit approval input, staging-scoped Cloudflare/Supabase configuration, preflight validation, anonymous-access denial checks and two-learner progress-isolation acceptance. See the [Worker and Supabase staging deployment runbook](docs/STAGING_WORKER_DEPLOYMENT_RUNBOOK.md). The staging Worker workflow does not apply database migrations; those require the separate, explicitly confirmed migration workflow. No staging deployment is performed by ordinary pushes.
