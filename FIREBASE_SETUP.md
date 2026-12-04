# Firebase Setup and Production Authentication Migration

## Current repository state

The current application is a static learning platform. Its legacy sign-in uses browser localStorage/sessionStorage and is **demonstration-only**. Browser storage and JavaScript can be modified by the visitor; therefore they cannot securely identify a user or authorize administrator actions.

The previous optional cloud adapter used anonymous Firebase Authentication and wrote progress to Firestore documents named after a username. That did not prove ownership of those documents. In this refresh, cloud sync is intentionally disabled until a verified identity model is implemented.

**Do not enable Firestore test mode or anonymous access for user progress. Do not put service-account credentials in browser code or Git.**

## Safe baseline included

- `firestore.rules` denies all reads and writes until a secure Firebase Authentication integration is deployed.
- `assets/firebase.js` exposes a disabled adapter so the current application continues to work locally without making anonymous Firestore requests.
- Local progress remains in browser localStorage. Users should export/retain their own backups using the app's existing backup function before clearing browser data.
- Firebase web configuration values are not service-account secrets, but API key restrictions, authorized domains, App Check and Security Rules are still required.

## Recommended production architecture

1. Create a Firebase project and register the production web application.
2. Enable Firebase Authentication email/password (or approved SSO); enable email verification and configure verified email-based password recovery.
3. Require MFA for privileged administrators. Do not allow public sign-up to assign privileged roles.
4. Provision administrators through a trusted server process using Firebase Admin SDK. Store authorization in custom claims or a server-controlled role record.
5. Use the verified Firebase Auth UID as the Firestore document path: `users/{request.auth.uid}`. Never use a username supplied by the browser as the ownership key.
6. Enforce access in Firestore Rules and in every backend endpoint. Never trust role/session values from localStorage, sessionStorage, URL parameters or request bodies.
7. Apply Firebase App Check, authorized-domain restrictions, rate limiting where supported, audit events and alerting for privileged actions.
8. Migrate existing progress only after users authenticate. Define a verified account-linking procedure; do not automatically associate anonymous or username-keyed records with a claimed email account.
9. Add automated tests for unauthenticated access, cross-user reads/writes, privilege escalation, account recovery and administrator-only operations.
10. Rotate any credentials that may have been exposed. Never commit Firebase Admin service-account JSON, private keys, or production secrets.

## Example rules design (for review after Auth is implemented)

The deployed `firestore.rules` in this branch deliberately denies all access. The following is a **design example only**, not yet the active rules. Adapt it to the exact data schema and verified custom claims, then test it with the Firebase Emulator Suite before deployment:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() {
      return request.auth != null;
    }
    function isAdmin() {
      return signedIn() && request.auth.token.admin == true;
    }
    match /users/{uid} {
      allow read: if signedIn() && (request.auth.uid == uid || isAdmin());
      allow create, update: if signedIn() && request.auth.uid == uid;
      allow delete: if isAdmin();
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

This example intentionally does not let a user write their own role claim. Admin claims must be issued only by a trusted Admin SDK process. Consider separating profile/progress from role metadata and restricting writable fields with `request.resource.data.diff(resource.data)`.

## Local development

Run the static application from its directory:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/landing.html`. The local demo login and progress storage are not suitable for production data.

## Deployment checklist

- Deploy the reviewed hosting build and configure security headers at the hosting layer (CSP, HSTS, Referrer-Policy, X-Content-Type-Options and frame restrictions).
- Verify mobile/desktop layouts, keyboard navigation and accessibility.
- Run all Playwright tests and Firebase Emulator Security Rules tests.
- Confirm that the browser makes no anonymous Firestore requests.
- Confirm that one authenticated user cannot read or modify another user's data.
- Confirm that no client can grant itself an administrator role.
- Review privacy notice, retention, deletion and backup/restore workflows before onboarding real learners.
