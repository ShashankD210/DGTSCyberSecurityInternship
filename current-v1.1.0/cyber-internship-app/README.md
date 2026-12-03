# Cyber Internship Companion v1.1.0

Self-paced cybersecurity internship program as a static web app. Branded for **Datta Guru Tech Solution**.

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

Datta Guru Tech Solution: Navy `#1e3a5f` / Gold `#c58d2c`

## License

See root README for license information.