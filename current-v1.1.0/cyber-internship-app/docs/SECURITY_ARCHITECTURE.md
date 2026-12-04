# Security architecture

Two things are covered here: **(A)** the security of the web app itself, and **(B)** the security architecture of the practice lab the program teaches learners to build. Both matter, because this program asks learners to run deliberately vulnerable machines.

**Status note for the 1.1.1 refresh:** This document's earlier statements that the application has no login are historical and no longer describe the current source. The application includes a browser-local demonstration login. Its localStorage/sessionStorage identity and client-side roles are not trusted authorization controls. The public demo credentials and username-only reset flow have been removed, but this does not make the app production-ready. See [AUTHENTICATION_REMEDIATION.md](AUTHENTICATION_REMEDIATION.md) for required production controls.

**Version 1.1.0 · Reviewed against the code in this repository · Not an independent audit**

---

# Part A. Web application security

## A1. Security objectives

1. A learner's progress and writing stay private to their own browser.
2. Nothing a learner types, or restores from a backup, can run as code in the page (no XSS).
3. The app cannot be turned into a channel that sends data elsewhere.
4. Hosting the app adds as little attack surface as possible.
5. The program never pushes learners toward illegal or unsafe activity.

## A2. Assets and data classification

| Asset | Classification | Where it lives | Notes |
|---|---|---|---|
| Progress, hours, dates, quiz scores | Low | Browser `localStorage` | Not sensitive on its own |
| Journal, reflections, notes, report drafts | **Medium** | Browser `localStorage` | May contain lab details; the app warns not to store real secrets |
| Learner name, portfolio link | **Medium (personal data)** | Browser `localStorage` | Needed for the certificate |
| Static content (modules, links, answers) | Public | Host | Answers to the quizzes are visible in the source by design |
| Passwords, API keys, real IPs, account IDs | **Must never be entered** | Not stored by design | The workbook, capstone and portfolio pages tell learners to remove them |

The app collects no analytics, uses no cookies, and makes no API calls.

## A3. Trust boundaries

```mermaid
flowchart LR
  subgraph Learner device
    B[Browser tab<br/>app origin] --- LS[(localStorage<br/>same-origin only)]
  end
  B -->|HTTPS static files| H[Host / CDN]
  B -->|stylesheet + font files| GF[Google Fonts]
  B -.->|new tab, rel=noopener noreferrer| X[External learning sites]
```

Boundaries: (1) device to host, (2) app origin to third-party font host, (3) app to external sites, (4) the learner's other tabs and extensions, which share the machine but not the origin's storage.

## A4. Threat model (STRIDE)

| Threat | Example | Control in this design | Residual risk |
|---|---|---|---|
| **S**poofing | A copy of the site hosted elsewhere, or a phishing clone | HTTPS-only hosting; no login or credentials to steal; certificate text states it is not accredited | A clone can still look the same. Verify the URL |
| **T**ampering with content | Attacker changes a link or answer on the host | Static files in version control; host with restricted write access; links reviewed on each release | Host compromise would change content. See A7 |
| **T**ampering with state | A malicious or corrupted backup pasted into Restore | Restore accepts only a JSON object with the expected top-level shape and strips `__proto__`, `constructor`, `prototype` at every depth (1.1.0); all values are escaped on render | A backup can still hold wrong values; the worst effect is bad numbers in the user's own tracker |
| **R**epudiation | A learner disputes a score | Not applicable: no server, no grading authority. The certificate says it is self-issued | None by design |
| **I**nformation disclosure | Another site reads progress | `localStorage` is origin-scoped; no third-party scripts; `connect-src 'none'`; `referrer: no-referrer`; no data leaves the page | Anyone with access to the learner's browser profile can read it. Shared computers need a private window |
| **I**nformation disclosure (leaked secrets) | Learner pastes a password into a journal | UI warnings in Workbook, Capstone, Career kit and Lab pages | Cannot be enforced technically |
| **D**enial of service | Host overload | Static CDN hosting scales; no server logic | Host-level outage |
| **E**levation of privilege | XSS runs attacker script in the app origin | See A5 | Low if the review rules are followed |

## A5. Controls in detail

### Cross-site scripting (the main risk for an app that builds HTML strings)
- Every user-controlled string inserted into HTML goes through `esc()`, which escapes `& < > " '`. This covers text, attribute values (including `data-text` for copy buttons) and textarea contents. Values that must be numbers are coerced (`+x||0`) before display, and the module status is forced into its three allowed values when read.
- Static content that contains markup (for example inline `<code>` or `<a>`) is authored in the source files, never taken from user input.
- External link targets come only from the constant `L` table in `data.js`.
- Numeric inputs are clamped (score fields have a maximum) before being stored.
- The smoke test types `<img src=x onerror=...>` into the journal and fails if it executes or becomes an element.
- A second test replaces **every value in the saved state** with that payload (simulating a hostile backup) and opens every page. It found unescaped output affecting four pages during development (module status, attempt scores, final score); they are fixed, and the test now guards against regressions. The CSP also blocked every attempted handler while those spots existed, which is the reason to keep both controls.

### Content Security Policy (meta tag in `index.html`)

```
default-src 'none';
script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src https://fonts.gstatic.com;
img-src 'self' data:;
connect-src 'none';
base-uri 'none'; form-action 'none'; object-src 'none'
```

| Directive | Effect |
|---|---|
| `script-src 'self'` | Only the two script files from this origin run. No inline script, no `eval`, no third-party script |
| `connect-src 'none'` | The page cannot call `fetch`, XHR or WebSocket, so data cannot be sent out even if a bug existed |
| `default-src 'none'` | Anything not listed is blocked |
| `base-uri`, `form-action`, `object-src` | Blocks base-tag hijacking, form posts to other sites and plugins |
| `style-src ... 'unsafe-inline'` | **Known weakness.** The views use some inline `style` attributes. This allows CSS injection but not script execution. See A8 |

A meta tag cannot set `frame-ancestors`, `X-Frame-Options` or HSTS. Set those as response headers at the host (A7).

### Secrets check and offline worker (added in 1.1.0)
- The secrets check reads a textarea that is **not** bound to state. Input is capped at 200 KB and 2,000 characters per line, patterns are linear-time, results are escaped and matches are shown partly hidden (first two characters only). Nothing is stored or transmitted. It is a helper, not a guarantee: images, metadata and commit history are out of scope.
- The service worker handles same-origin `GET` requests only, is network-first, caches code files (not user data) and deletes old caches on activation. `sw.js` is served with `Cache-Control: no-cache` so fixes reach users quickly. CSP adds `manifest-src 'self'` and `worker-src 'self'` and nothing else.
- Restore sanitises recursively (`cleanObj`): `__proto__`, `constructor` and `prototype` are dropped at any depth and nesting beyond 16 levels is cut off.

### Storage safety
- All reads and writes are wrapped in `try/catch`; a blocked or full store never breaks the page.
- Saves flush on `pagehide` so edits are not lost.
- The backup is copied to the clipboard as plain JSON by the learner's own action. The app never uploads it.

### Links and navigation
- External links use `target="_blank" rel="noopener noreferrer"`, so the opened site cannot reach back into the app and does not receive a referrer.
- Hash routing only selects among known views; an unknown value shows the dashboard.

### Supply chain
- No npm packages, no CDN scripts. The only third-party request is the Google Fonts stylesheet and font files. If those are blocked, the app falls back to system fonts.
- To remove even that dependency, self-host the three font families and delete the two Google domains from the CSP.

### Privacy
- No account, cookie, tracking pixel, analytics or server log of learner actions from the app itself. Your host's access logs will still record page requests (IP address, time, file). Say so in any privacy notice you publish.
- Learners can delete everything by clearing site data for the origin.

## A6. Safe-use design (content controls)

The program teaches offensive techniques, so the content itself is part of the security architecture:

| Control | Where it appears |
|---|---|
| Authorization first: only test systems you own or have written permission to test | Ethics rules, Start Here, Module 6, Capstone rules, every cheat sheet header |
| Isolated lab network, never bridged | Lab Setup step 4, Verify checklist |
| Malware work only with harmless samples (EICAR) in a disconnected VM | Module 13, Lab safety reminders |
| Passwords generated by the learner, never real ones | Module 10, password cracking cheat sheet |
| Secrets check before publishing a portfolio | Module 20, Capstone self-review, Career kit, Portfolio checklist |
| Honest representation (not an accredited qualification, not employment) | Certificate, Career kit, FAQ |
| Responsible disclosure for real vulnerabilities found | Ethics rules |

## A7. Secure deployment

Host the files from any static host (GitHub Pages, Netlify, Cloudflare Pages, an S3 bucket behind a CDN, or nginx). Requirements:

1. **HTTPS only**, with HTTP redirected. Enable HSTS.
2. **Response headers** (the meta CSP is a fallback; headers are stronger and are the only way to set the last three lines):

```
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
```

3. **Dedicated origin.** `localStorage` is shared by every page on the same origin. Do not host this app on an origin that also runs other apps, or their scripts could read the learner's data.
4. **Least-privilege publishing.** Only maintainers can push to the production branch; require review and use two-factor authentication on the hosting and source accounts.
5. **No secrets in the repository.** There are none to store; keep it that way.
6. **Cache policy.** Version asset filenames or use short caching for `assets/*` so a link or answer fix reaches learners quickly.

## A8. Known limitations and accepted risks

| Item | Risk | Plan |
|---|---|---|
| `style-src 'unsafe-inline'` | CSS injection if an escaping bug were introduced | Move inline `style` attributes to classes, then remove `'unsafe-inline'` |
| Quiz and exam answers are in the page source | A learner can look them up | Accepted: this is a self-assessment tool, not a proctored exam |
| Self-scored knowledge checks | Learners can mark themselves generously | Accepted; the handbook asks for honesty and the portfolio is the real proof |
| No integrity check on stored data | A user or extension can edit their own `localStorage` | Accepted; only affects that user |
| Unencrypted storage | Anyone with access to the browser profile can read notes | Use a private window on shared machines; do not enter secrets |
| Google Fonts request reveals the learner's IP to Google | Minor privacy leak | Self-host fonts |
| Link rot and changed free-tier terms | Learners follow stale advice | Re-check the link directory every 3 to 6 months (see A10) |
| Command accuracy | Commands were checked against documentation, not run on a live machine | Test once in a fresh VM before each release |

## A9. Security review checklist (run before every release)

- [ ] Every new dynamic value in an HTML string uses `esc()` (search `app.js` for `${` inside attributes and element bodies)
- [ ] No `innerHTML` assignment of anything that came from storage, the URL or the clipboard without `esc()`
- [ ] No `eval`, `new Function`, `document.write`, inline `on*=` handlers or `javascript:` links
- [ ] No new third-party script or request; CSP unchanged or tightened
- [ ] New external links come from the `L` table and carry `rel="noopener noreferrer"`
- [ ] Smoke test passes, including the XSS probe and the CSP-error check
- [ ] Response headers verified on the live site (for example with browser dev tools)
- [ ] Links in `data.js` re-checked and the check date updated
- [ ] New content that describes an attack technique has an authorization or isolation reminder next to it

## A10. Incident and change handling

| Event | Response |
|---|---|
| Wrong or dangerous instruction found in content | Fix in `data.js`, regenerate JSON, redeploy the same day, note it in the Updates page |
| Vulnerability reported in the app | Reproduce, fix, add a regression case to the smoke test, redeploy; thank the reporter. Publish a contact address or `security.txt` for reports |
| Hosting account compromise | Rotate credentials, restore files from version control, force a cache purge, review the diff of every deployed file |
| Free-tier or exam change (prices, versions) | Update the link note and the module "Check before you start" box; change the check date |

---

# Part B. Practice lab security architecture (what learners build)

## B1. Goals
Let a beginner attack deliberately vulnerable systems **without** exposing their own network, files or accounts, and let them recover quickly from mistakes.

## B2. Reference design

```mermaid
flowchart TB
  NET((Internet))
  HOME[Home or school router and other devices]
  subgraph HOST[Learner computer: host OS, no lab data, antivirus on]
    VB[VirtualBox]
    subgraph LABNET[NAT Network LabNet - isolated from the LAN]
      K[Kali Linux VM<br/>attacker workstation<br/>Juice Shop container on 127.0.0.1:3000]
      MS[Metasploitable 2 VM<br/>vulnerable target]
      SIEM[Ubuntu VM: Wazuh<br/>4 vCPU, 8 GB RAM]
      SB[Sandbox VM<br/>networking OFF<br/>EICAR samples only]
    end
  end
  K -->|attacks only inside LabNet| MS
  MS -.->|logs, agent| SIEM
  K -->|outbound only for updates| NET
  HOME -. no inbound path to lab .- LABNET
  MS -. never bridged, never internet-facing .- NET
  SB -. no network .- NET
```

## B3. Controls

| Risk | Control | Verified by |
|---|---|---|
| Vulnerable VM reachable from the home or work network | Attach to **NAT Network (LabNet)** only; never **Bridged Adapter** | Lab Setup "Network isolation" check |
| Vulnerable VM reachable from the internet | No port forwarding; Metasploitable never given internet access | Lab Setup "Target reachable" check from Kali only |
| Juice Shop or DVWA exposed to other machines | Bind containers to `127.0.0.1` (for example `-p 127.0.0.1:3000:3000`) | Browser on Kali works; other VMs cannot connect |
| Malware escapes the sandbox | EICAR test file only; disconnected VM; snapshot and restore; shared folders and clipboard off | Module 13 task |
| Breaking the lab permanently | Snapshot "Clean Install" for each VM; snapshot before risky tasks | Lab Setup step 6 |
| Default credentials left in place | Change the Kali `kali/kali` password on first login; Metasploitable (`msfadmin/msfadmin`) is safe only because it is isolated | Lab Setup step 3 |
| Tampered downloads | Download from official pages only and verify the SHA-256 checksum | Lab Setup step 3 |
| Real data in the lab | No personal data, real passwords or work files in lab VMs | Safety reminders |
| Scanning real systems | Scope rule: only lab machines; written permission otherwise | Ethics rules, Module 6 |
| Leaking secrets in reports | Hide account IDs, IPs, keys; run a secrets check before publishing | Module 16, Module 20, Portfolio checklist |
| Cloud bill or account takeover (Module 16) | MFA on the root user, a least-privilege user, a budget alert, and do not upgrade from the Free plan by accident | Module 16 mastery check |
| Weak host machine | Use browser labs (TryHackMe, PortSwigger) instead of local VMs | Lab Setup options table |

## B4. Defence in depth for the learner

1. **Authorization** (rules and mindset) →
2. **Isolation** (LabNet, no bridging, localhost binding) →
3. **Containment** (snapshots, disconnected sandbox) →
4. **Detection** (Wazuh in Weeks 3 to 4 shows the learner what their own attacks look like) →
5. **Hygiene** (checksums, password change, secrets check) →
6. **Evidence and honesty** (screenshots, honest resume wording).

## B5. Residual risks for learners
- Hypervisor escape vulnerabilities exist in principle; keep VirtualBox and the host OS updated.
- A mis-set network adapter is the most likely real-world accident. The verify checklist exists for this reason.
- Free-tier terms, tool versions and defaults change; re-check before relying on them.
