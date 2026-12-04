## Summary

Describe the change and the user or security problem it addresses.

## Change category

- [ ] Security fix
- [ ] Feature
- [ ] Bug fix
- [ ] Documentation
- [ ] CI/CD or dependency maintenance

## Validation

- [ ] JavaScript syntax checks pass
- [ ] Security configuration check passes
- [ ] Browser regression tests pass
- [ ] Pages build completes and artifact contents are verified
- [ ] I reviewed the rendered changes where applicable

## Security review

- [ ] No secrets, credentials, tokens, or personal data are committed
- [ ] No client-side check is being represented as server-side authorization
- [ ] Any new external origin is justified and reflected in CSP
- [ ] Authentication and authorization changes are enforced server-side
- [ ] Firestore rules remain deny-by-default unless ownership and authenticated access are tested
- [ ] Dependencies and workflow permissions are appropriate

## Deployment impact

- [ ] No production deployment required
- [ ] Deployment configuration changed and reviewed
- [ ] Rollback or recovery steps are documented

## Known limitations

List any untested behavior, follow-up work, or risks. Do not mark demo authentication as production-ready.
