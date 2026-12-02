# Cyber Internship Companion

A free, self-paced cybersecurity internship program as a single web app: 20 modules over four weeks, three pace tracks, lab setup, weekly knowledge checks, a 20-question final assessment, capstone rubric, tracker, certificate, career kit and an organizer kit. Built from the original 14 program files (Handbook in Word and PDF, Lab Setup Guide, Workbook, Excel Tracker, Certificate, Organizer Kit, Recommendations, Verification Report, Module 0, Cheat Sheets, Capstone Guide, Career Kit, Final Assessment, Start Here Index).

Content checked on 27 November 2026. Prices, free-tier terms and exam versions change; confirm on the official page before relying on them.

## Run it
```
python3 -m http.server 8080
# open http://localhost:8080
```
No install, no build. Progress is saved in your browser only.

## Project layout
```
index.html                 page shell and Content Security Policy
assets/styles.css          design tokens, themes, layout
assets/data.js             all program content as constants
assets/app.js              state, pages, events, persistence
content/*.json             the same content as portable JSON
docs/ARCHITECTURE.md       how the app is built
docs/SECURITY_ARCHITECTURE.md   app security, threat model, lab security design
docs/CONTENT_MAP.md        original file to app page mapping
docs/DEPLOYMENT.md         hosting, headers, release checklist
docs/QA_REPORT.md          what was audited, results, known gaps
tests/smoke.test.js        browser smoke, XSS and hostile-state tests
tests/behaviour.test.js    rules, links, backup and axe accessibility tests
tests/offline.test.js      service worker and offline load test
tests/run.js               starts a server and runs a test file
manifest.webmanifest, sw.js, assets/icon.svg   offline support and install icon
docs/ROADMAP.md            further recommendations not yet built
scripts/regen-content.js   rebuilds content/*.json from assets/data.js
_headers                   security headers for Netlify and Cloudflare Pages
.well-known/security.txt.template   fill in and rename when you have a contact
.github/workflows/ci.yml   CI: syntax, content in sync, tests
CHANGELOG.md, CONTRIBUTING.md, package.json, .gitignore
```

## Test and maintain
```
npm install            # once; also run: npx playwright install chromium
npm test               # smoke, XSS and hostile-state tests (starts its own local server)
npm run test:behaviour # Excel and handbook rules, links, backup, accessibility scan
npm run regen          # rebuild content/*.json after editing assets/data.js
npm run test:offline   # service worker installs and the app loads with the network off
npm run test:all       # all three suites in turn
npm start              # serve at http://localhost:8080
```
Expected last line of the test: `ALL CHECKS PASSED`. CI (`.github/workflows/ci.yml`) runs the same checks on every push.

## Privacy and security in one paragraph
No accounts, cookies, analytics or server. Everything a learner writes stays in their own browser's `localStorage`. A strict Content Security Policy blocks inline scripts and all network calls from the page. See `docs/SECURITY_ARCHITECTURE.md` for the threat model and the lab-isolation design learners are taught to build.

## Honest limits
This is self-directed training, not an accredited course or an employer placement. About 100 hours and 5 hours per module are planning estimates. Commands were checked against documentation but not run on a live machine; test them once in a fresh lab VM.

## Legal and safety
Only test systems you own or have written permission to test. Keep vulnerable machines in an isolated network. Use harmless samples such as EICAR for malware work.
