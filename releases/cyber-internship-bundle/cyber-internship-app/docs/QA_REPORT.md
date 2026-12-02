# QA report

**Version 1.0.1 · 2 December 2026 · Method: automated checks plus comparison against the 15 source files**
This is a self-audit by the builder, not an independent review.

## 1. Scope
All 15 supplied files: Start Here Index, Handbook (Word and PDF), Lab Setup Guide, Learner Workbook, Self-Paced Tracker (Excel), Certificate, Organizer Kit, Recommendations and Changes, Verification Report, Module 0, Cheat Sheets and Glossary, Capstone Guide and Rubric, Career Kit, Final Assessment. And the app built from them.

## 2. Content fidelity

| Check | Method | Result |
|---|---|---|
| Every content string in the app appears verbatim in the sources | 766 strings (modules, quizzes, exam, cheat sheets, glossary, interview answers, capstone, rubric, links, ethics) matched against the text of all source files | 742 matched. The other 24 are internal link IDs and one heading I shortened ("Wireshark display filters" for "Wireshark") |
| Final exam answer key | Parsed the answer key and every question and option from the Word file; compared to the app | 20 of 20 questions, options, order and correct answers match |
| Weekly knowledge-check questions and model answers | Parsed from the Workbook; compared in order | All 4 weeks match |
| Per-module links | URLs in each module section of the Handbook compared to the app's links for that module | All 20 modules match |
| Link directory | All URLs in the Excel Resources sheet compared to the app | 47 of 47 match in both directions |
| PDF versus Word handbook | Word-frequency comparison of the full text | Same content; differences are only line-break artefacts (for example "Confirmed" split across lines) |
| Sections present | Handbook sections 1 to 10 and appendix, Verification Report sections 1 to 5, Recommendations sections 1 to 6 | Four gaps found and fixed in 1.0.1: Handbook sections 8 and 9, Verification method and re-verify steps, full honest-notes list |

## 3. Behaviour (tests/behaviour.test.js)
- Pace planner reproduces the Excel sheet: 20 modules at 5 hours and 10 hours a week gives 100 hours, 10 weeks, finish 9 Feb 2027 from a 1 Dec 2026 start, track Relaxed. Track thresholds: 4 weeks Sprint, 9 weeks Steady.
- Completing a module sets its dates; average hours per completed module is computed.
- Knowledge-check gates: 5 and 4 of 5 move on; 3 retakes after a day; 2 redoes the module tasks. A saved 5 of 5 shows Passed.
- Final exam: 15 of 20 is below the pass mark; 16 of 20 passes.
- Certificate stays a preview until all 20 modules are complete and the exam is passed.
- Rubric limits each score to its maximum; total updates.
- Journal add and delete; backup copy and restore round-trips exactly; an invalid backup is rejected.
- Link filter and reference search return expected results.
- Every internal link resolves to a real page; every external link is https with `rel="noopener noreferrer"` and opens in a new tab.

## 4. Security tests (tests/smoke.test.js)
Pages render without errors or CSP violations; progress survives reload; typed HTML in a field stays text; a state where every stored value is an XSS payload cannot inject an element on any page; no page scrolls sideways at 390 px. The hostile-state test found real escaping gaps that affected four pages during development (fixed).

## 5. Accessibility
axe-core (WCAG 2.0 A and AA) on all 16 top-level pages in light and dark found: 16 colour-contrast failures (light theme only; fixed by darkening two colours), 32 unnamed progress bars, 5 unlabelled checkboxes and 1 unlabelled text area (all fixed). The final run reports none.
Not done: keyboard-only walkthrough, screen reader, zoom to 400 percent, other browsers.

## 6. Bugs found in this audit and fixed
1. Unescaped output on four pages that a tampered backup could exploit (module status, attempt score, final score).
2. Possible loss of the last edit if the tab closed within 150 ms (now saved on page hide).
3. Light-theme contrast below 4.5:1 for the active menu item and two label colours.
4. Missing accessible names (progress bars, lab checkboxes, resume box).
5. Missing content listed in section 2.
6. Two bugs in my own test tooling (a blocking server and stale element handles), not in the app.

## 7. Known gaps
- Commands in the cheat sheets and lab guide were checked against documentation in the source files, not run on a live machine. Test them once in a fresh Kali VM.
- Prices, free-tier limits and exam versions are as of 27 November 2026 per the sources. I did not re-verify them on the web; re-check before relying on them.
- The hosted preview cannot print or download files, so the certificate is copy-and-screenshot only.
- Only Chromium was tested.
- No licence chosen; `security.txt` contact not filled in.
- `style-src 'unsafe-inline'` remains in the CSP (inline style attributes); see `SECURITY_ARCHITECTURE.md` A8.
