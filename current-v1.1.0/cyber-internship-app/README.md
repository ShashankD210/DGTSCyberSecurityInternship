# Cyber Internship Companion v1.1.1 — Security and UI refresh

Self-paced cybersecurity internship program as a static web app. Branded for **Datta Guru Tech Solution**.

## Public landing page

Open `landing.html` for the public-facing program overview. The landing page links into the existing internship application at `login.html`.

## Security status

The browser-local login is a demonstration-only compatibility layer. Predictable demo credentials and username-only password reset have been removed; public registration can create learner accounts only. Cloud sync is disabled because the former anonymous Firebase flow did not securely establish document ownership. Firestore rules in the repository deny access by default.

Do not use this static build for real accounts, personal data, or production authorization until verified Firebase Authentication, UID-based rules and server-enforced roles are implemented. See `docs/AUTHENTICATION_REMEDIATION.md` and the root `FIREBASE_SETUP.md`.

## Quick Start

```bash
# Run locally
cd current-v1.1.0/cyber-internship-app && python3 -m http.server 8080
# Open http://localhost:8080/cyber-internship-app/login.html

# Or open hosted build directly
open current-v1.1.0/hosted/index.html
```

## Live Demo

**Production**: https://shashankd210.github.io/DGTSCyberSecurityInternship/

## Project Structure

```
cyber-internship-app/
├── index.html              # App entry (requires login)
├── login.html              # Login page
├── 404.html                # SPA routing for GitHub Pages
├── robots.txt              # SEO
├── manifest.webmanifest    # PWA
├── sw.js                   # Service worker
├── _headers                # Security headers
├── .well-known/security.txt # Vulnerability disclosure
├── assets/
│   ├── app.js              # Main logic
│   ├── auth.js             # Auth (PBKDF2)
│   ├── login.js            # Login handlers
│   ├── firebase.js         # Disabled cloud adapter pending secure Auth
│   ├── data.js             # All content
│   ├── styles.css          # Navy/Gold theme
│   └── icon.svg
├── content/*.json          # Portable content
├── docs/                   # Technical docs
├── scripts/                # Build tools
├── tests/                  # Playwright tests
├── package.json
├── CHANGELOG.md
└── CONTRIBUTING.md
```

## Features

- 20 modules across 4 weeks
- Role-based auth (superadmin/participant)
- PBKDF2 password hashing
- Local progress storage with export/import backup; cloud sync disabled pending secure Firebase Auth
- Offline-first PWA
- CSP baseline and documented hosting security headers
- 100-point capstone rubric

## Testing

```bash
npm install
npx playwright install chromium
npm test              # Smoke tests
npm run test:behaviour # Full behaviour
npm run test:offline   # Offline tests
npm run test:all       # All suites
npm run build:hosted   # Single-file build
```

## Demo Credentials

No default demo credentials are provisioned. Create a local learner account from the login page for a non-production demonstration. Administrator provisioning is intentionally unavailable in the static client.

## Theme

Datta Guru Tech Solution: Navy `#10243a` / Cyan `#0891b2`

## License

See root README for license information.