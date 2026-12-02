# Changelog

## 1.1.0 (2026-12-02)
New features (each one comes from the Recommendations document or from a gap found in the audit):
- **Study log** (`#log`): daily hours, this week against your target, day streak, one-click delete. Plans for a buffer day.
- **Extras and reviews** (`#extras`): the nine recommended extras from the Recommendations document as a checklist, plus two-week retake reminders for each weekly knowledge check. The dashboard shows a note when a review is due.
- **Secrets check** (`#secrets`): scans pasted text for private keys, AWS, GitHub, Slack and Google keys, JWTs, password assignments, email addresses and public or private IP addresses. Runs only in the page, masks matches, and never stores or sends what you paste.
- **Glossary flashcards** (`#flash`): Leitner-style boxes (cards you miss come back first).
- **Search** (`#search`, press `/` anywhere): modules, commands, glossary, interview questions and links in one place.
- **Copy progress summary** (Tracker): a Markdown summary you can paste into a note, email or portfolio.
- **Offline use** (project build): web app manifest and a network-first service worker; the app loads with the network off. Progress is never cached by the worker (it stays in `localStorage`).
- **Print styles** for the project build (hides menus and buttons) and a **Skip to content** link.
Security hardening:
- Restore now strips `__proto__`, `constructor` and `prototype` at every depth (was top level only) and limits nesting depth.
- CSP gains `manifest-src 'self'; worker-src 'self'`.
Tests: behaviour suite extended (log, reviews, secrets, flashcards, search, deep restore, summary); new `tests/offline.test.js`; `npm run test:all`.
Docs: new `docs/ROADMAP.md` with further recommendations not yet built.

## 1.0.1 (2026-12-02)
- Audit: all 742 content strings checked verbatim against the source files; answer keys, quiz order, per-module links and the 47-link directory checked against the originals. PDF handbook confirmed identical to the Word handbook.
- Added content that was missing: Handbook sections 8 (Portfolio and next steps) and 9 (Getting help and staying motivated); Verification Report method and limits and how to re-verify; the full honest-notes list.
- Accessibility: darkened light-theme accent and success colours (contrast 4.27 and 4.42 to above 4.5), named all progress bars, labelled the lab verification checkboxes and the resume box. axe-core now reports no WCAG A or AA violations in either theme.
- Added `tests/behaviour.test.js` (Excel and handbook rules, accessibility) and `npm run test:behaviour`; CI runs both suites.
- Added `docs/QA_REPORT.md`.

## 1.0.0 (2026-12-02)
- First release: 20 modules, Module 0, lab setup, cheat sheets and glossary, link directory (47 links, checked 27 Nov 2026), weekly knowledge checks, 20-question final assessment, workbook, capstone rubric, tracker with pace planner, certificate, career kit, organizer kit, updates and verification page.
- Strict Content Security Policy; no inline scripts, no network calls from the page.
- Hostile-state test found and fixed unescaped output on four pages (module status, attempt scores, final score).
- Progress saves immediately when the tab is hidden or closed.
