# Cyber Internship Companion v1.1.1 — Security and UI refresh

Self-paced cybersecurity internship program as a static web app. Branded for **Datta Guru Tech Solution**.

## Public landing page\n\nOpen `landing.html` for the public-facing program overview. The landing page links into the existing internship application at `login.html`.\n\n## Security status\n\nThe browser-local login remains a demonstration-only compatibility layer. Public demo credentials and username-only password reset have been removed, and public registration can create learner accounts only. No administrator bootstrap is provided by the static client. Do not use this build for real user accounts, personal data, or production authorization until Firebase Authentication and server-enforced roles are implemented. See `docs/AUTHENTICATION_REMEDIATION.md`.\n\n## Quick Start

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
│   ├── firebase.js         # Firestore sync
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
- Hybrid storage: localStorage + Firestore
- Offline-first PWA
- Strict CSP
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

| Role | Username | Password |
|------|----------|----------|
| Superadmin | admin | admin123 |
| Participant | learner | learn123 |

## Theme

Datta Guru Tech Solution: Navy `#10243a` / Cyan `#0891b2`

## License

See root README for license information.