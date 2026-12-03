# DGTSCyberSecurityInternship

**Cyber Internship Companion** — A free, self-paced cybersecurity internship program as a single web app, branded for **Datta Guru Tech Solution** (https://www.dattaguruit.co.in/).

Built from 14 original program documents (Handbook in Word/PDF, Lab Setup Guide, Workbook, Excel Tracker, Certificate, Organizer Kit, Recommendations, Verification Report, Module 0, Cheat Sheets, Capstone Guide, Career Kit, Final Assessment, Start Here Index).

---

## Quick Start

```bash
# Run the web app locally
cd current-v1.1.0/cyber-internship-app && python3 -m http.server 8080
# Open http://localhost:8080/cyber-internship-app/login.html

# Or open the single-file hosted build directly
open current-v1.1.0/hosted/index.html
```

---

## Live Demo (Zero-Cost Hosting)

**Production URL**: https://shashankd210.github.io/DGTSCyberSecurityInternship/

Hosted free on **GitHub Pages** with **Firebase Firestore** for cross-device data sync.

---

## Project Structure

```
DGTSCyberSecurityInternship/
├── .github/workflows/pages.yml     # CI/CD: auto-deploy to GitHub Pages
├── .gitignore                      # Ignores node_modules, source files, build artifacts
├── FIREBASE_SETUP.md               # 5-minute Firebase configuration guide
├── PLATFORM_RECOMMENDATION.md      # Platform analysis & decision rationale
├── README.md                       # This file
├── SHA256SUMS                      # Root-level checksums
├── START_HERE.md                   # Quick reference
└── current-v1.1.0/                 # Latest complete bundle (v1.1.0)
    ├── cyber-internship-app/       # Main web app project
    │   ├── index.html              # App entry point (requires login)
    │   ├── login.html              # Login page with demo credentials
    │   ├── 404.html                # SPA routing for GitHub Pages
    │   ├── robots.txt              # SEO configuration
    │   ├── manifest.webmanifest    # PWA manifest
    │   ├── sw.js                   # Service worker (offline support)
    │   ├── _headers                # Security headers for Netlify/Cloudflare
    │   ├── .well-known/security.txt # Vulnerability disclosure (RFC 9116)
    │   ├── assets/
    │   │   ├── app.js              # Main application logic
    │   │   ├── auth.js             # Authentication (PBKDF2, sessions)
    │   │   ├── login.js            # Login page handlers
    │   │   ├── firebase.js         # Firebase/Firestore integration
    │   │   ├── data.js             # All content data (modules, checks, etc.)
    │   │   ├── styles.css          # Datta Guru theme (Navy/Gold)
    │   │   └── icon.svg            # App icon
    │   ├── content/*.json          # Portable JSON content
    │   ├── docs/                   # Technical documentation
    │   │   ├── ARCHITECTURE.md
    │   │   ├── CONTENT_MAP.md
    │   │   ├── DEPLOYMENT.md
    │   │   ├── QA_REPORT.md
    │   │   ├── ROADMAP.md
    │   │   └── SECURITY_ARCHITECTURE.md
    │   ├── scripts/
    │   │   ├── build-hosted.js     # Single-file build generator
    │   │   └── regen-content.js    # Content regeneration
    │   ├── tests/                  # Playwright test suites
    │   ├── package.json            # Dev deps: playwright, axe-core
    │   ├── CHANGELOG.md
    │   └── CONTRIBUTING.md
    ├── hosted/index.html           # Single-file production build (154KB)
    ├── MANIFEST.md                 # Every file with size and SHA-256
    ├── SHA256SUMS                  # Bundle checksums
    └── README.md                   # App-specific documentation
```

---

## Features

### Core Program
- **20 modules** across 4 weeks: Foundations → Offensive Security → Defensive Security → Capstone
- **3 pace tracks**: Sprint (4 weeks), Steady (8 weeks), Relaxed (12 weeks)
- **Lab setup guide**: VirtualBox, Kali Linux, isolated networks, Juice Shop, DVWA, Metasploitable 2

### Learning & Assessment
- **Weekly knowledge checks** with mastery gates (5/5, 4/5 pass, retake logic)
- **Final assessment**: 20 MCQ + written finding (16/20 to pass)
- **Capstone guide & rubric**: 3 options, 100-point rubric, skills matrix
- **Glossary flashcards**: 4-box Leitner system (50+ terms)

### Tracking & Portfolio
- **Tracker**: Pace planner, module status, study log, extras checklist with 2-week review reminders
- **Certificate generator**: Self-paced completion certificate with portfolio link
- **Portfolio items**: 12 required artifacts (lab write-ups, reports, screenshots, resume, presentation)

### Career & Organization
- **Career kit**: Resume template, LinkedIn guide, job search habits, 6 role profiles
- **Organizer kit**: Mentor rubric, enrollment letter, reference letter templates
- **Whole-app search** (press `/` anywhere)
- **Secrets scanner**: Detects passwords, keys, IPs, private keys in text

### Technical Excellence
- **Offline-first**: Service worker, PWA manifest, installable
- **Print styles**: Clean portfolio-ready output
- **Strict CSP**: No inline scripts, no external network calls, localStorage only
- **Hybrid storage**: localStorage (primary) + Firestore (cloud sync)
- **Cross-device sync**: Progress follows user across devices (when Firebase configured)

---

## Theme & Branding

**Datta Guru Tech Solution** branding throughout:
- Primary: Navy `#1e3a5f`
- Accent: Gold `#c58d2c`
- Light mode only (no theme toggle - consistent branding)
- WCAG AA compliant contrast ratios
- Glossy card/panel design with subtle animations

---

## Authentication & Roles

| Role | Username | Password | Access |
|------|----------|----------|--------|
| **Superadmin** | `admin` | `admin123` | Full access + User Management |
| **Participant** | `learner` | `learn123` | All learning content |

- **PBKDF2** password hashing (100,000 iterations, SHA-256)
- Session-based auth via `sessionStorage`
- User management: create/delete users, change roles (superadmin only)

---

## Zero-Cost Hosting Platform

### Recommended Stack: GitHub Pages + Firebase

| Component | Platform | Cost | Why |
|-----------|----------|------|-----|
| **Static Hosting** | GitHub Pages | Free forever | Native Actions, Fastly CDN, custom domains |
| **Database** | Firebase Firestore | Free tier | Real-time sync, offline, auth, 1GB/50K reads/day |
| **CI/CD** | GitHub Actions | Free | Native, zero-config, runs on push |
| **Domain/SSL** | Both | Free | Custom domains, auto-HTTPS |

### Free Tier Capacity
- **GitHub Pages**: Unlimited bandwidth, 1GB storage
- **Firebase**: 1GB storage, 50K reads/day, 20K writes/day, 10GB/month bandwidth
- **Supports**: 1,000+ active users on free tier

---

## Deployment Steps

### Automated: Cloudflare Pages via GitHub Actions (Recommended)

**Zero-config, auto-deploys on every push to `main`:**

1. **Create Cloudflare API Token**:
   - Go to: https://dash.cloudflare.com/profile/api-tokens
   - "Create Token" → "Custom token"
   - Permissions: **Account → Cloudflare Pages → Edit**
   - Copy token

2. **Get Account ID**:
   - Go to: https://dash.cloudflare.com/ (any page)
   - Right sidebar → "Account ID" → Copy

3. **Add GitHub Secrets**:
   - Repo → Settings → Secrets and variables → Actions
   - **New repository secret**: `CLOUDFLARE_API_TOKEN` = your token
   - **New repository secret**: `CLOUDFLARE_ACCOUNT_ID` = your account ID

4. **Done!** Push to `main` → GitHub Actions builds & deploys to Cloudflare Pages

**Live URL**: https://dgts-cyber-internship.pages.dev

---

### Manual: Cloudflare Pages Dashboard (Alternative)

1. Go to: https://dash.cloudflare.com/pages
2. **Connect to Git** → Select `ShashankD210/DGTSCyberSecurityInternship`
3. **Configure**:
   - Project name: `dgts-cyber-internship`
   - Build command: `npm run build`
   - Build output directory: `current-v1.1.0/hosted`
   - Root directory: (leave blank)
4. **Settings → Builds & deployments → Edit**:
   - Change **Deploy command** from `npx wrangler deploy` to:
     ```
     npx wrangler pages deploy current-v1.1.0/hosted --project-name=dgts-cyber-internship --branch=main
     ```
5. **Save and Deploy**

> **Note**: The default Cloudflare Pages deploy command (`npx wrangler deploy`) is for Workers, not Pages. You must change it to `npx wrangler pages deploy` for static site deployment.

---

### Legacy: GitHub Pages (Still Works)

1. Settings → Pages → Source: **GitHub Actions**
2. Live at: https://shashankd210.github.io/DGTSCyberSecurityInternship/

---

### Configure Firebase for Cloud Sync (Optional, 5 minutes)

1. **Create project**: https://console.firebase.google.com/ → `dgts-cyber-internship`
2. **Firestore**: Build → Firestore Database → Create database (test mode)
3. **Authentication**: Build → Authentication → Enable **Email/Password**
4. **Get config**: Project Settings → Web app (</>) → Copy `firebaseConfig`
5. **Update code**: Edit `current-v1.1.0/cyber-internship-app/assets/firebase.js`:
   ```javascript
   const FIREBASE_CONFIG = {
     apiKey: "YOUR_ACTUAL_API_KEY",
     authDomain: "YOUR_PROJECT.firebaseapp.com",
     projectId: "YOUR_ACTUAL_PROJECT_ID",
     storageBucket: "YOUR_PROJECT.appspot.com",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```
6. **Deploy rules**: Firestore → Rules → Paste from `FIREBASE_SETUP.md` → Publish

---

### Custom Domain (Optional)

**Cloudflare Pages / GitHub Pages**:
1. Dashboard → Custom domains → Add `internship.dattaguruit.co.in`
2. DNS: Add CNAME `dgts-cyber-internship.pages.dev` (or `shashankd210.github.io`)

**Firebase**:
1. Authentication → Settings → Authorized domains → Add your domain

---

## Alternative Zero-Cost Platforms

| Platform | Deploy Command | Best For |
|----------|----------------|----------|
| **Cloudflare Pages** | Connect repo at dash.cloudflare.com/pages → Build: `npm run build:hosted`, Output: `current-v1.1.0/hosted` | **Best alternative**: Edge performance, Workers, D1 DB, free WAF |
| **Netlify** | Drag `current-v1.1.0/hosted/` to app.netlify.com/drop | Forms, edge functions |
| **Vercel** | `npx vercel --prod current-v1.1.0/hosted` | Analytics, edge network |
| **Firebase Hosting** | `firebase deploy --only hosting` | Google ecosystem |

See `ALTERNATIVE_PLATFORMS.md` for full comparison matrix and migration guide.

---

## Local Development

```bash
cd current-v1.1.0/cyber-internship-app

# Install dependencies (once)
npm install
npx playwright install chromium

# Start dev server
python3 -m http.server 8080
# Open http://localhost:8080/cyber-internship-app/login.html

# Run tests
npm test              # Smoke, XSS, hostile-state tests
npm run test:behaviour # Excel/handbook rules, links, accessibility
npm run test:offline   # Service worker & offline load
npm run test:all       # All three suites

# Build hosted version
npm run build:hosted  # Outputs to current-v1.1.0/hosted/index.html
```

**Expected test output**: `ALL CHECKS PASSED`

---

## Content Verification

Content verified **27 November 2026**. 

> **Important**: Prices, free-tier terms, and exam versions change frequently. Confirm on official pages before relying on them.
> - CompTIA Security+ SY0-801 launches 17 Nov 2026; SY0-701 retires 11 Jun 2027
> - AWS Free Tier changed July 2025 (up to $200 credits for 6 months)
> - Nessus Essentials terms changed (check current IP limits)
> - ISC2 CC free program ended 20 May 2026

---

## Security

- **CSP**: Strict Content Security Policy via meta tags
- **Password hashing**: PBKDF2 (100k iterations, SHA-256)
- **Session management**: sessionStorage (cleared on browser close)
- **Firestore rules**: User data isolation (`request.auth.uid == userId`)
- **Input sanitization**: All user content escaped before render
- **XSS protection**: Tested via hostile-state injection tests
- **No secrets in repo**: Firebase config uses placeholders
- **Security headers**: `_headers` file for Netlify/Cloudflare Pages
- **Vulnerability disclosure**: `.well-known/security.txt` (RFC 9116)

---

## Legal & Safety

- Self-directed training, **not an accredited course** or employer placement
- ~100 hours and 5 hours/module are planning estimates
- Commands checked against documentation but **not run on live machines** — test in a fresh lab VM
- Only test systems you own or have written permission to test
- Keep vulnerable machines in isolated networks
- Use harmless samples (e.g., EICAR) for malware work

---

## Documentation

| File | Description |
|------|-------------|
| `FIREBASE_SETUP.md` | Complete Firebase configuration guide |
| `PLATFORM_RECOMMENDATION.md` | Platform analysis & decision rationale |
| `current-v1.1.0/cyber-internship-app/docs/ARCHITECTURE.md` | System architecture |
| `current-v1.1.0/cyber-internship-app/docs/SECURITY_ARCHITECTURE.md` | Security design |
| `current-v1.1.0/cyber-internship-app/docs/DEPLOYMENT.md` | Deployment details |
| `current-v1.1.0/cyber-internship-app/docs/QA_REPORT.md` | Quality assurance report |
| `current-v1.1.0/cyber-internship-app/docs/CONTENT_MAP.md` | Content-to-module mapping |
| `current-v1.1.0/cyber-internship-app/docs/ROADMAP.md` | Future enhancements |

---

## License

Choose a license before publishing. See `current-v1.1.0/cyber-internship-app/.well-known/security.txt.template` — fill in and rename when you have a security contact.

---

## Support & Contact

- **Website**: https://www.dattaguruit.co.in/
- **Security**: mailto:security@dattaguruit.co.in
- **Issues**: https://github.com/ShashankD210/DGTSCyberSecurityInternship/issues
- **Repository**: https://github.com/ShashankD210/DGTSCyberSecurityInternship