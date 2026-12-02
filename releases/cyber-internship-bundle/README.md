# Cyber Internship Companion: complete bundle

Everything from the start of the work in one place.

| Folder or file | What it is |
|---|---|
| `cyber-internship-app/` | The web app project (v1.0.1): `index.html`, `assets/`, `content/*.json`, `docs/`, `tests/`, `scripts/`, CI file, headers file, README. Start with its `README.md` |
| `hosted/index.html` | The single-file build that is published as the hosted artifact (same code, inlined) |
| `source-files/` | Your 15 original files, unchanged (the hash prefixes were removed from the names) |
| `audit/` | Scripts that re-check the app against the source files (`bash audit/run_audit.sh`) |
| `MANIFEST.md` | Every file in this bundle, with size and SHA-256 |
| `SHA256SUMS` | Checksums; verify with `sha256sum -c SHA256SUMS` |

## Documents (inside `cyber-internship-app/docs/`)
`ARCHITECTURE.md`, `SECURITY_ARCHITECTURE.md`, `CONTENT_MAP.md`, `DEPLOYMENT.md`, `QA_REPORT.md`. Also `CHANGELOG.md`, `CONTRIBUTING.md` and `README.md` at the project root.

## Quick start
```
cd cyber-internship-app && python3 -m http.server 8080     # open http://localhost:8080
cd cyber-internship-app && npm install && npm test         # tests (also: npx playwright install chromium)
bash audit/run_audit.sh                                    # content audit against source-files/
```
Or open `hosted/index.html` directly in a browser: it is self-contained (it still loads fonts from Google if online).

## Before you publish anywhere
Choose a licence, fill in `cyber-internship-app/.well-known/security.txt.template`, and re-check prices, free-tier terms and exam versions (content dates from 27 November 2026).
