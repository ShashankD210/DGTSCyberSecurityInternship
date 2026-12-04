# Cyber Internship Companion v1.1.1

Self-paced cybersecurity internship learning application, branded for Datta Guru Tech Solution.

## Current security status

The login implementation is browser-local and demonstration-only. It does not provide trusted identity, secure server-side authorization or multi-user data isolation. Public signup creates learner-level local demo accounts only. There are no default credentials. Cloud sync is disabled because the previous anonymous Firebase integration did not establish secure ownership. The repository Firestore rules deny all access.

Do not use this static demo for real accounts, personal/confidential records or production authorization. Do not treat PBKDF2 hashes in browser storage, sessionStorage, hidden UI controls or client-side roles as production security controls.

## Hosting

Recommended zero-cost static host: **Cloudflare Pages Free**, deployed through the existing GitHub Actions + Wrangler workflow; only `main` is permitted to deploy production. This is a recommendation and deployment plan; the Cloudflare project has not yet been provisioned or verified.

See:
- [Hosting decision and cutover checklist](../../../PLATFORM_RECOMMENDATION.md)
- [Target solution architecture](docs/ARCHITECTURE_TARGET.md)
- [Target security architecture](docs/SECURITY_ARCHITECTURE_TARGET.md)
- [Current security architecture](docs/SECURITY_ARCHITECTURE.md)
- [Authentication remediation](docs/AUTHENTICATION_REMEDIATION.md)

## Quick start

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/landing.html` or `http://localhost:8080/login.html`.

## Structure

- `landing.html`: public program landing page.
- `login.html`: demonstration login and learner-only local registration.
- `index.html`: learning application shell.
- `assets/`: application logic, styles, demo authentication adapter and disabled cloud adapter.
- `content/`: portable curriculum content.
- `scripts/`: build and content utilities.
- `tests/`: Playwright smoke, behavior and offline suites.
- `docs/`: architecture, security, deployment and QA documentation.

## Features

- 20 learning modules across four weeks.
- Learning checks, final assessment and capstone rubric.
- Glossary, lab setup guidance and career resources.
- Local progress storage with export/import.
- Offline-first PWA and print styles.

## Test and build

```bash
npm ci
npx playwright install chromium
npm run test:all
npm run build:pages
npm run build:hosted
``

## Demo account setup

No default demo credentials are provisioned. Create a local learner account from the login page for a non-production demonstration. Administrator provisioning is intentionally unavailable in the static client.

## Production readiness gate

Before real user accounts or cloud learner records are enabled, implement and test managed authentication, server-side authorization, database row-level security, audit logging, privacy/retention processes, backup/restore and incident response.
