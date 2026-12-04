# Security Policy

## Supported versions

Security fixes are prioritized for the latest version on the default branch. Older releases may not receive security updates.

## Reporting a vulnerability

Please do not disclose suspected vulnerabilities in public issues, pull requests, screenshots, or discussions.

Use GitHub's **Report a vulnerability** feature in the repository's Security tab to submit a private vulnerability report. Include:

- A concise description and potential impact.
- Affected paths, versions, and deployment configuration.
- Reproduction steps or a minimal proof of concept that does not access real user data.
- Any suggested mitigation.

Do not include credentials, personal data, live exploit payloads against third-party systems, or production secrets.

## Response expectations

The maintainers will acknowledge reports as soon as practical, assess severity and reproducibility, and coordinate remediation and disclosure with the reporter. No fixed response-time SLA is promised.

## Current security limitations

The current application authentication is a browser-local demonstration, not production identity or authorization. Client-side roles and browser storage are not trusted security boundaries. Firestore rules are intentionally deny-all. Do not use the application to store real personal, internship, or confidential organizational data until server-side authentication, authorization, ownership enforcement, audit logging, and security testing are implemented.
