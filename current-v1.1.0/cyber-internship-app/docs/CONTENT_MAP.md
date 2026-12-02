# Content map

Where every original file from the program went, and where to change it.

| Original file | App page (route) | Source in code | Portable copy |
|---|---|---|---|
| 00 Start Here Index | Start Here (`#start`) | `V.start` in `app.js` | none (prose) |
| 01 Handbook (Word and PDF; the PDF was compared word by word with the Word file and is the same content) | 20 Modules (`#modules`, `#module-N`), Start Here (sections 1 to 3, 8, 9, FAQ), Knowledge Checks (section 6 gates), Capstone (section 7), Ethics (section 10), Link Directory (appendix) | `M`, `WEEKS`, `L`, `ETHICS` in `data.js` | `modules.json`, `links.json`, `career.json` |
| 02 Lab Setup Guide | Lab Setup (`#lab`) | `V.lab` | none (prose, commands) |
| 03 Learner Workbook | Workbook (`#workbook`), Knowledge Checks (`#checks`) | `V.workbook`, `KC` | `knowledge-checks.json` |
| 04 Self-Paced Tracker (Excel) | Tracker (`#tracker`), module pages, Knowledge Checks, Link Directory | `pace()`, `V.tracker`, `SKILLS`, `PORT`, `L` | `tracker-defaults.json`, `links.json` |
| 05 Certificate | Certificate (`#certificate`) | `V.certificate` | none |
| 06 Organizer Kit | Organizer Kit (`#organizer`) | `V.organizer`, `refLetter` | none |
| 07 Recommendations and Changes | Updates and Checks (`#updates`) | `V.updates` | none |
| 08 Verification Report (method and limits, corrections, confirmed, not verified, how to re-verify) | Updates and Checks (`#updates`), status column of the Link Directory | `V.updates`, `L[*][3]` | `links.json` |
| 09 Module 0 | Module 0 (`#module-0`) | `V['module-0']` | none |
| 10 Cheat Sheets and Glossary | Cheat Sheets (`#reference`) | `CHEATS`, `GLOSS` | `cheatsheets.json`, `glossary.json` |
| 11 Capstone Guide and Rubric | Capstone (`#capstone`) | `CAPS`, `RUBRIC` | `capstone.json` |
| 12 Career Kit | Career Kit (`#career`) | `V.career`, `IQ`, `ROLES`, `CERTS` | `interview-questions.json`, `career.json` |
| 13 Final Assessment | Final Assessment (`#final`) | `FA`, `FLOG`, `V.final` | `final-assessment.json` |

## Tracker (Excel) to app

| Excel sheet | App equivalent |
|---|---|
| Pace Planner | Tracker, "Pace planner" (same formulas; see `ARCHITECTURE.md` 4.6) |
| Module Tracker | Each module page (status, dates, hours, confidence, notes) and the Tracker table; "Days taken" is computed |
| Knowledge Checks | Knowledge Checks page (two or more attempts, best score, pass at 4 of 5) and the Tracker summary |
| Skills Matrix | Tracker, "Skills matrix" (before, after, growth, evidence, average growth) |
| Portfolio Checklist | Tracker, "Portfolio checklist" (done flag and link per item) |
| Resources | Link Directory (search and status filter) |

## Things the app adds that the files did not have
Progress dashboard and header progress bar; per-module evidence and mastery-check checkboxes; auto-scored final exam; live rubric totals; copy buttons for commands and templates; light and dark themes; backup and restore of progress. Added in 1.1.0: study log, recommended-extras checklist (the nine items in Recommendations section 3, verbatim) with two-week retake reminders, secrets check, glossary flashcards (same terms as the glossary), whole-app search, progress summary, offline use. None of these change or replace source content.

## Things deliberately left out
Printing and file download (not available in the hosted viewer; use copy and screenshots); accounts and cloud sync; any grading by a server.

## Content known to date quickly
Re-check these first at every release: Security+ version dates, Nessus Essentials terms, Splunk Free limits, TryHackMe free-plan limits, AWS Free plan terms, ISC2 CC programme status, Google Cybersecurity Certificate price, OWASP Top 10 edition, NIST SP 800-61 revision.
