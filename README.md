# DGTSCyberSecurityInternship

**Cyber Internship Companion** — A free, self-paced cybersecurity internship program as a single web app, branded for **Datta Guru Tech Solution**.

Built from 14 original program documents (Handbook in Word/PDF, Lab Setup Guide, Workbook, Excel Tracker, Certificate, Organizer Kit, Recommendations, Verification Report, Module 0, Cheat Sheets, Capstone Guide, Career Kit, Final Assessment, Start Here Index).

---

## Quick Start

```bash
# Run the web app locally
cd current-v1.1.0/cyber-internship-app && python3 -m http.server 8080
# Open http://localhost:8080

# Or open the single-file hosted build directly
open current-v1.1.0/hosted/index.html
```

---

## Project Structure

```
DGTSCyberSecurityInternship/
├── current-v1.1.0/                 # Latest complete bundle (v1.1.0)
│   ├── cyber-internship-app/       # Main web app project
│   │   ├── index.html              # Entry point with strict CSP
│   │   ├── assets/                 # styles.css, data.js, app.js, icon.svg
│   │   ├── content/*.json          # Portable JSON content (modules, checks, glossary, etc.)
│   │   ├── docs/                   # Architecture, security, deployment, QA, roadmap
│   │   ├── tests/                  # Playwright test suites (smoke, behaviour, offline)
│   │   ├── scripts/                # build-hosted.js, regen-content.js
│   │   ├── manifest.webmanifest    # PWA manifest
│   │   ├── sw.js                   # Service worker for offline support
│   │   ├── package.json            # Dev deps: playwright, axe-core
│   │   ├── _headers                # Security headers for Netlify/Cloudflare
│   │   └── .well-known/security.txt.template
│   ├── hosted/index.html           # Single-file production build (inlined CSS/JS)
│   ├── source-files/               # 15 original docx/pdf/xlsx files
│   ├── audit/                      # Content verification scripts
│   ├── MANIFEST.md                 # Every file with size and SHA-256
│   ├── SHA256SUMS                  # Checksums (verify: sha256sum -c SHA256SUMS)
│   └── README.md                   # App-specific documentation
│
├── project-docs/                   # Copied documentation for quick reading
│   ├── ARCHITECTURE.md
│   ├── SECURITY_ARCHITECTURE.md
│   ├── CONTENT_MAP.md
│   ├── DEPLOYMENT.md
│   ├── QA_REPORT.md
│   ├── ROADMAP.md
│   ├── CHANGELOG.md
│   ├── CONTRIBUTING.md
│   └── README.md
│
├── source-text-extracts/           # Plain-text extracts of 15 source files + tracker
│   ├── 00_Start_Here_Index.md
│   ├── 01_Self-Paced_Cybersecurity_Internship_Handbook.md
│   ├── 02_Lab_Setup_Guide.md
│   ├── 03_Learner_Workbook.md
│   ├── 04_Self-Paced_Tracker_dump.txt
│   ├── 05_Certificate_of_Self-Paced_Completion.md
│   ├── 06_Organizer_Kit.md
│   ├── 07_Recommendations_and_Changes.md
│   ├── 08_Verification_Report.md
│   ├── 09_Module_0_Computer_and_Command_Line_Basics.md
│   ├── 10_Cheat_Sheets_and_Glossary.md
│   ├── 11_Capstone_Guide_and_Rubric.md
│   ├── 12_Career_Kit.md
│   ├── 13_Final_Assessment.md
│   ├── handbook_pdf.txt
│   └── handbook_pdf_raw.txt
│
├── releases/                       # Earlier deliverables
│   └── cyber-internship-bundle/    # v1.1.0 release bundle (zipped)
│
├── SHA256SUMS                      # Root-level checksums
└── START_HERE.md                   # Quick reference
```

---

## Features

- **20 modules** across 4 weeks: Foundations → Offensive Security → Defensive Security → Capstone
- **3 pace tracks**: Sprint (4 weeks), Steady (8 weeks), Relaxed (12 weeks)
- **Lab setup guide**: VirtualBox, Kali Linux, isolated networks, Juice Shop, DVWA, Metasploitable 2
- **Weekly knowledge checks** with mastery gates (5/5, 4/5 pass, retake logic)
- **Final assessment**: 20 MCQ + written finding (16/20 to pass)
- **Capstone guide & rubric**: 3 options, 100-point rubric, skills matrix
- **Tracker**: Pace planner, module status, study log, extras checklist with 2-week review reminders
- **Certificate generator**: Self-paced completion certificate with portfolio link
- **Career kit**: Resume template, LinkedIn guide, job search habits
- **Organizer kit**: Mentor rubric, enrollment letter, reference letter templates
- **Glossary flashcards**: 4-box Leitner system
- **Whole-app search** (press `/`)
- **Secrets scanner**: Detects passwords, keys, IPs, private keys in text
- **Offline-first**: Service worker, PWA manifest, installable
- **Print styles**: Clean portfolio-ready output
- **Strict CSP**: No inline scripts, no external network calls, localStorage only

---

## Theme

Branded for **Datta Guru Tech Solution** (https://www.dattaguruit.co.in/):
- Primary: Navy `#1e3a5f`
- Accent: Gold `#c58d2c`
- Light & dark mode support
- Glossy card/panel design with subtle animations
- WCAG AA compliant in light mode

---

## Deployment & Hosting (Zero-Cost)

### Recommended: GitHub Pages (Free Forever)

**Already configured** — automatic deployment on every push to `main`:

1. Go to: https://github.com/ShashankD210/DGTSCyberSecurityInternship/settings/pages
2. Source: **GitHub Actions** (already selected by workflow)
3. Your site will be live at: **https://shashankd210.github.io/DGTSCyberSecurityInternship/**

The workflow (`.github/workflows/pages.yml`) builds the single-file `hosted/index.html` and deploys it automatically.

---

### Alternative Zero-Cost Platforms

| Platform | Free Tier Limits | Best For | Deploy Command |
|----------|------------------|----------|----------------|
| **GitHub Pages** | Unlimited bandwidth, 1GB storage | GitHub repos, custom domains | Auto via Actions |
| **Cloudflare Pages** | Unlimited requests, 500 builds/mo | Edge performance, Workers | `wrangler pages deploy current-v1.1.0/hosted` |
| **Netlify** | 100GB bandwidth, 300 build mins/mo | Forms, edge functions | Drag `current-v1.1.0/hosted/` to dashboard |
| **Vercel** | 100GB bandwidth, unlimited personal | Edge network, analytics | `vercel --prod current-v1.1.0/hosted` |
| **Firebase Hosting** | 10GB storage, 360MB/day transfer | Google ecosystem | `firebase deploy --only hosting` |

**All support:** Custom domains, HTTPS, global CDN, zero server maintenance.

---

### Quick Deploy (Manual)

```bash
# GitHub Pages (after enabling in repo settings)
# Just push to main - workflow handles it

# Cloudflare Pages
npx wrangler pages deploy current-v1.1.0/hosted --project-name=dgts-cyber-internship

# Netlify (drag-and-drop)
# 1. Go to app.netlify.com/drop
# 2. Drop current-v1.1.0/hosted/ folder

# Vercel
npx vercel --prod current-v1.1.0/hosted

# Firebase
firebase init hosting  # select current-v1.1.0/hosted as public dir
firebase deploy --only hosting
```

---

### Security Headers

The `_headers` file (in `cyber-internship-app/`) provides CSP, HSTS, and other security headers. Copy to your platform:

- **Netlify/Cloudflare Pages**: Works automatically from `_headers`
- **GitHub Pages**: Add via `_headers` in repo root or use `next.js` middleware equivalent
- **Vercel**: Create `vercel.json` with headers
- **Firebase**: Configure in `firebase.json`

---

## Testing

```bash
cd current-v1.1.0/cyber-internship-app

# Install deps (once)
npm install
npx playwright install chromium

# Run tests
npm test              # Smoke, XSS, hostile-state tests
npm run test:behaviour # Excel/handbook rules, links, backup, accessibility
npm run test:offline   # Service worker & offline load
npm run test:all       # All three suites
```

Expected output: `ALL CHECKS PASSED`

---

## Content Date

Content verified **27 November 2026**. Prices, free-tier terms, and exam versions change frequently — confirm on official pages before relying on them.

---

## Legal & Safety

- Self-directed training, **not an accredited course** or employer placement
- ~100 hours and 5 hours/module are planning estimates
- Commands checked against documentation but **not run on live machines** — test in a fresh lab VM
- Only test systems you own or have written permission to test
- Keep vulnerable machines in isolated networks
- Use harmless samples (e.g., EICAR) for malware work

---

## License

Choose a license before publishing. See `current-v1.1.0/cyber-internship-app/.well-known/security.txt.template` — fill in and rename when you have a security contact.