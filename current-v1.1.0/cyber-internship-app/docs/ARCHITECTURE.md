> **Current status clarification (4 December 2026):** This document describes the static learning-app architecture and must be read together with [ARCHITECTURE_TARGET.md](ARCHITECTURE_TARGET.md). The current browser-local login is demo-only; cloud sync is disabled; Firestore denies all access; there is no trusted API or server-side role enforcement. The recommended zero-cost host is Cloudflare Pages Free. Phase 2 identity/API/database components are proposed, not implemented.

# Architecture

**Product:** Cyber Internship Companion, a self-paced cybersecurity internship program as a web app.
**Version:** 1.1.0 · **Content checked:** 27 November 2026 · **Owner:** program maintainer

## 1. Goals and constraints

| Goal | Consequence for the design |
|---|---|
| Anyone can use it for free, with no sign-up | No accounts, no backend, no database |
| Learner data stays private | All progress is stored in the learner's own browser |
| Works on weak computers and phones | Plain HTML, CSS and JavaScript; no build step, no framework |
| Easy to host and easy to audit | Static files only; zero runtime dependencies besides a font stylesheet |
| Content changes often (prices, versions, links) | Content lives in data files, separate from UI code |

Non-goals: multi-user features, instructor dashboards, server-side grading, accredited certification.

## 2. System context

```mermaid
flowchart LR
  L[Learner browser] -->|HTTPS GET static files| H[Static host or CDN]
  L -->|fonts CSS and files| G[Google Fonts]
  L -->|outbound links, new tab| E[External sites: TryHackMe, PortSwigger, NIST, Kali ...]
  L <-->|read and write| LS[(localStorage<br/>key cyberint.v1)]
  O[Organizer / mentor] -. optional, out-of-band .-> L
```

There is no application server. The only network traffic the app itself causes is the initial download of its static files and the font stylesheet. Progress is never sent anywhere. External learning resources open in a new tab.

## 3. Component view

```mermaid
flowchart TB
  subgraph Static files
    IDX[index.html<br/>shell + CSP]
    CSS[assets/styles.css<br/>tokens, layout, themes]
    DATA[assets/data.js<br/>content constants]
    APP[assets/app.js<br/>state, views, events]
  end
  subgraph Runtime in browser
    ST[State object S]
    RT[Hash router]
    VW[View functions V.*]
    EV[Delegated event handlers]
    PS[Persistence: debounce + flush]
  end
  IDX --> CSS & DATA & APP
  DATA --> VW
  RT --> VW --> DOM[(DOM #view)]
  DOM --> EV --> ST --> PS --> LS[(localStorage)]
  ST --> VW
```

| Component | File | Responsibility |
|---|---|---|
| Shell | `index.html` | Page frame, CSP meta tag, header, nav container, `#view` mount point |
| Styles | `assets/styles.css` | Colour and type tokens, light and dark themes, responsive layout, components |
| Content | `assets/data.js` | Modules, quizzes, exam, cheat sheets, glossary, links, rubric. Read-only constants |
| Logic and views | `assets/app.js` | State, pace maths, one render function per page, event handling, persistence |
| Content mirror | `content/*.json` | The same content as portable JSON for reuse in other tools (see 7) |
| Docs and tests | `docs/`, `tests/` | This documentation and the smoke test |

## 4. Runtime design

### 4.1 Routing
Hash routing: `#home`, `#modules`, `#module-7`, `#lab`, `#checks`, and so on. `route()` reads `location.hash`; `render()` picks `V[route]` or `V.module(n)` for `module-N`. Unknown routes fall back to the dashboard. A thrown error inside a view is caught and shown as an in-page notice instead of a blank screen.

### 4.2 Rendering
Each page is a pure-ish function returning an HTML string built from state and constants. `render(keepScroll)` writes it to `#view`, redraws the nav and the header progress bar, restores scroll position and re-opens any `<details>` that were open. Every dynamic string passes through `esc()` (see the security document).

### 4.3 State and data binding
Form controls carry `data-bind="path.to.value"`. One delegated `input`/`change` listener writes the value into state with `setp(path, value)`. Controls marked `data-re` (selects, checkboxes, radios, score inputs) also trigger a re-render so derived numbers and strike-throughs update. Text search boxes marked `data-live` re-render while typing and restore the caret.

### 4.4 Actions
Buttons use `data-act="name"`; one delegated click listener dispatches to the `ACT` table (copy, save quiz attempt, submit exam, add journal entry, backup, restore). There are no inline event handlers, which is what allows a strict script CSP.

### 4.4a Version 1.1 views and state
New routes: `#search`, `#flash`, `#log`, `#extras`, `#secrets`. New state keys: `S.log` (array of `{d,h,n}`), `S.extras` (object, index to boolean), `S.fc` (object, glossary index to box 0 to 3). All three are type-checked on load and again inside the views, so a tampered backup cannot crash a page. The secrets check keeps its input in an unbound textarea (`#sc_in`) on purpose: nothing pasted there ever enters `S`, so it cannot be saved. `sw.js` is registered only when a manifest link and an `http(s)` origin exist, so the single-file hosted build skips it silently.

### 4.5 Persistence
`save()` debounces writes by 150 ms; `flush()` writes immediately and is also called on `pagehide` and when the tab becomes hidden, so the last edit is not lost. Every storage call is wrapped in `try/catch`; if storage is blocked, the app still works for the session but does not remember anything.

## 5. Data model

All learner data is one JSON object under the `cyberint.v1` key.

| Key | Shape | Used by |
|---|---|---|
| `pace` | `{start, hpw, hpm}` | Pace planner, dashboard, certificate |
| `m` | `{ [moduleNo]: {status, start, end, hours, conf, evd, mcp, notes} }` | Module pages, tracker |
| `kc` | `{ [week]: {ans:{i:text}, got:{i:'y'\|'n'}, att:[{s,d}]} }` | Knowledge checks |
| `fin` | `{ans:{i:index}, sub, score, t1, t2, t1ok, t2ok}` | Final assessment |
| `com` | commitment fields and four pledge booleans | Workbook, certificate name |
| `jr` | array of journal entries | Workbook |
| `refl` | `{ [week]: {good, hard, skill, revisit, conf, why, goal} }` | Workbook |
| `cr`, `inc` | finding form, incident form with timeline rows | Workbook |
| `cap` | `{opt, plan, sc:{i:points}, chk:{i:bool}}` | Capstone |
| `skill`, `port` | self-ratings; portfolio done flags and links | Tracker |
| `cert`, `org` | certificate and organizer-letter fields | Certificate, organizer kit |
| `lab`, `m0`, `gh`, `iq`, `f` | checklist flags and UI state | Lab, Module 0, Career kit |
| `log` | array of `{d, h, n}` (date, hours, note) | Study log, progress summary |
| `extras` | `{ [index]: true }` | Extras and reviews |
| `fc` | `{ [glossary index]: box 0 to 3 }` | Glossary flashcards |

The theme choice is stored separately under `cyberint.v1.theme`.
Content is never written into state, so updating content never needs a data migration. If the model changes in a breaking way, bump the key to `cyberint.v2` and add a one-time migration that reads the old key.

### 4.6 Derived numbers (pace planner)
- total hours = modules × hours per module
- weeks needed = ceil(total hours ÷ hours per week)
- projected finish = start date + weeks × 7
- closest track = Sprint if ≤ 5 weeks, Steady if ≤ 9, otherwise Relaxed
- estimated finish = today + ceil(remaining modules × (average hours per completed module, or the assumption if none) ÷ hours per week) × 7

These match the formulas in the original Excel tracker. The 5 hours per module figure and the three tracks are planning estimates from the handbook, not measurements.

## 6. UI architecture

- **Layout:** sticky header; left rail navigation on screens wider than 900 px, a horizontally scrolling tab strip below that; one content column of panels.
- **Navigation groups:** Program, Learn (with Search), Practice (with Glossary Flashcards), Track (with Study Log and Extras and Reviews), Career (with Secrets Check), More. Every original file maps to a page (see `CONTENT_MAP.md`).
- **Theming:** all colours are CSS custom properties. Light is the base; dark applies through `prefers-color-scheme` and an explicit toggle (`data-theme`). Semantic colours (good, warning, bad) are separate from the accent.
- **Accessibility:** native controls, visible focus rings, labelled inputs, `aria-current` on navigation, `role="status"` toasts and `prefers-reduced-motion` respected. An automated axe-core scan (WCAG 2.0 A and AA rules) passes on every page in both themes; the light-theme accent and "good" colours were darkened after it found contrast of 4.27:1 and 4.42:1. Manual keyboard-only and screen-reader testing has not been done.
- **Responsive:** tables and code scroll inside their own wrappers; the page never scrolls sideways (checked at 390 px by the test).

## 7. Content pipeline

```mermaid
flowchart LR
  SRC[Source documents<br/>Handbook, Workbook, Lab Guide, Tracker ...] --> DATA[assets/data.js]
  DATA -->|node export| JSON[content/*.json]
  DATA --> APP[App pages]
```

`assets/data.js` is the working source for the app. `content/*.json` is generated from it so other tools (a static-site generator, a spreadsheet import, a future API) can reuse the content. To update a price, link or exam version: edit `data.js`, regenerate the JSON (command in `README.md`), run the smoke test, redeploy. Each link carries a status (`Confirmed` or `Domain only`) and the date it was checked.

## 8. Quality and testing

`tests/smoke.test.js` (Playwright, headless Chromium) checks that:
- every page renders without an in-page error and without JavaScript errors or CSP violations;
- marking a module complete updates the header and survives a reload;
- answering the final exam correctly scores 20 of 20;
- HTML typed into a text field, and HTML placed in every field of a restored backup, is shown as text and never becomes an element;
- no page scrolls horizontally at 390 px.

`tests/behaviour.test.js` adds checks that the app follows the Excel tracker and handbook rules (pace planner arithmetic and track thresholds, quiz gates at 5/4/3/2 of 5, exam pass mark 16 of 20, certificate unlock, rubric limits, backup round-trip, no dead internal links, safe external links) and runs the axe accessibility scan in light and dark.

Not covered: screen-reader and keyboard-only testing, browsers other than Chromium, and the learning quality of the content. See `SECURITY_ARCHITECTURE.md` A9 for the security review checklist and `QA_REPORT.md` for the audit results.

## 9. Key decisions

| # | Decision | Why | Trade-off |
|---|---|---|---|
| 1 | Static site, no backend | Zero cost, zero server attack surface, no learner data held | No sync between devices, no instructor view |
| 2 | State in `localStorage` | Private by default, works offline after first load | Lost if the learner clears site data; manual backup provided |
| 3 | No framework or build step | Few moving parts, easy to audit and host | More manual DOM-string code in `app.js` |
| 4 | HTML built as strings with a single `esc()` | Small and fast | Every new dynamic value must remember to escape; covered by the XSS test and review checklist |
| 5 | Delegated events, no inline handlers | Allows `script-src 'self'` | Slightly indirect code |
| 6 | Content separate from UI | Prices and versions change often | Two copies (JS and JSON) must be regenerated together |
| 7 | Self-scored quizzes | Free-text answers cannot be graded without a server | Honour system; the final exam multiple-choice part is auto-scored |

## 10. Future options (not built)
Optional sign-in with synced progress; instructor dashboard for cohorts using the Organizer Kit; localisation; export of the certificate as a file. Offline install and two-week retake reminders were built in 1.1.0. See `ROADMAP.md` for the full list.
