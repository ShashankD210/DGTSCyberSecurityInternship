# Changelog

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
