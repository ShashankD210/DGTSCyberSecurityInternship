# DGTSCyberSecurityInternship

**Cyber Internship Companion** — a free, self-paced cybersecurity internship learning application maintained by Datta Guru Tech Solution.

## Current project status

- The application is a static HTML/CSS/JavaScript learning app.
- Learner progress is stored locally in the browser and can be exported/imported.
- Browser-local login is a demonstration-only compatibility layer; it is not production authentication.
- Firebase cloud sync is disabled. Firestore rules deny all access.
- No server-side role enforcement or production API is currently implemented.
- Do not enter real personal, confidential, credential or regulated data in the demo.

## Recommended zero-cost hosting

**Recommended primary host: Cloudflare Pages Free.** Connect the private GitHub repository using Git integration, configure `main` as the production branch, and enable preview deployments for pull requests. Keep GitHub Pages as a fallback until Cloudflare deployment and acceptance checks are completed.

Cloudflare Pages is appropriate for the current static application. Static asset requests are free and unlimited under the current Pages plan; the Free plan has build concurrency and monthly build limits. Free-tier limits and terms can change. A custom domain name may still cost money.

No Cloudflare project or deployment has been created as part of this repository documentation update. The current published URL must not be described as Cloudflare-hosted until the deployment is verified.

See [Hosting decision and deployment settings](PLATFORM_RECOMMENDATION.md).

## Security maintenance

- [Security policy and private vulnerability reporting](SECURITY.md)
- Dependabot is configured to propose weekly npm and GitHub Actions dependency updates (`.github/dependabot.yml`). Review and test updates before merging.
- The production deployment job is gated by the GitHub Actions `production` environment; configure its branch restriction and environment-scoped Cloudflare secrets before deployment.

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

1. Work on a feature branch.
2. Open a pull request and review all changes.
3. Require syntax, HTML, browser and security checks to pass.
4. Deploy production only from protected `main`.
5. Verify live response headers, page routes, PWA/offline behavior and rollback.
6. Do not enable cloud sync or collect real learner records until managed authentication, server-side authorization, database row-level security, privacy processes and backup/restore are implemented and tested.

## Automated security operations

The [Security Analysis workflow](.github/workflows/security.yml) runs CodeQL JavaScript/TypeScript analysis, audits locked npm dependencies for high/critical advisories, reviews dependency changes in pull requests, and repeats scheduled checks weekly. See [Security operations and production-readiness runbook](SECURITY_OPERATIONS.md) for release gates and account-owner configuration steps.
