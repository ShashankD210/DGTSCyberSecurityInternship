# Contributing

## Changing content
Edit `assets/data.js`, then run `npm run regen` to refresh `content/*.json`. Commit both. CI fails if they differ.

## Changing code
- Every user-controlled string placed in HTML must go through `esc()`. Numbers that come from storage must be coerced.
- No inline event handlers, `eval`, new third-party scripts or network calls. The CSP will block them and the test will fail.
- Run `npm test` before opening a pull request, and walk the checklist in `docs/SECURITY_ARCHITECTURE.md` (A9).

## Accuracy rules for content
- Check prices, versions and free-tier terms on the official page and update the check date.
- Any technique that touches a target must sit next to an authorization or isolation reminder.
- Do not add real credentials, real IP addresses or live malware samples.

## Reporting a security problem
See `.well-known/security.txt.template`. Until a contact is published, open a private report with the maintainer rather than a public issue.

## Licence
No licence has been chosen yet. Add a `LICENSE` file before sharing the code publicly.
