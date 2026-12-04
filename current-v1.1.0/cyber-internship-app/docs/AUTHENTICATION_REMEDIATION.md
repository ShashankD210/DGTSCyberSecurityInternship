# Authentication and Website Refresh — Implementation Notes

## Changes in this branch
- Adds `landing.html`, a responsive public-facing landing page that links to the existing learning application.
- Removes published demo credentials from the login page.
- Removes the public self-service password reset path that previously allowed a password change using only a username.
- Restricts public account creation to the participant role in the browser UI and auth helper.
- Removes automatic creation of predictable `admin/admin123` and `learner/learn123` accounts.
- Adds an explicit warning that this browser-only authentication is not production-grade.
- Disables the previous anonymous Firebase/username-keyed Firestore sync until verified UID-based authentication is implemented.
- Adds fail-closed Firestore rules that deny all access by default.
- Preserves the existing 100,000-iteration PBKDF2 demo hash format so existing local demo accounts are not silently locked out by a hash-format change.

## Important security boundary
These changes reduce obvious account-takeover paths, but they do **not** convert the existing localStorage/sessionStorage authentication into secure server-side authentication. A user can still alter browser storage and JavaScript. Client-side role checks must never protect real administrative data.

Do not deploy this application for real users or sensitive information until the production migration below is complete.

## Required production migration
1. Configure Firebase Authentication with email/password or an enterprise identity provider; enable email verification.
2. Require MFA for administrators.
3. Provision administrator accounts only through a trusted administrative process (Firebase Admin SDK / Cloud Functions), never from a public signup form.
4. Use Firebase Authentication UID as the Firestore document key.
5. Enforce authorization in Firestore Security Rules and/or trusted backend endpoints. Never trust a role from localStorage, sessionStorage, request body, or query string.
6. Keep cloud sync disabled until anonymous-auth-based access is removed. Verify authenticated UID against the document path.
7. Implement Firebase password reset using the provider's verified email flow.
8. Add App Check, rate limiting where applicable, audit events, and alerting for privileged changes.
9. Add automated tests for unauthenticated access, cross-user reads/writes, role escalation, account recovery, and admin-only operations.
10. Remove any exposed demo/test accounts and rotate credentials if they were ever used outside a local test environment.

## Deployment and QA checklist
- Test `landing.html`, `login.html`, and the app on mobile and desktop.
- Verify keyboard navigation, focus visibility, labels, and color contrast.
- Run the existing Playwright and accessibility test suites.
- Validate the generated hosted build if it is used for deployment; the source landing page alone does not update `hosted/index.html`.
- Review the deployed CSP and hosting headers separately. Meta CSP is not a substitute for correct HTTP response headers.
## Continuous integration

The pull-request workflow now checks JavaScript syntax, required landing/login/app/security-rule files, and runs the Playwright smoke, behaviour and offline suites. A green workflow is required before merging. Firebase Emulator Rules tests remain a separate required production-readiness task.
