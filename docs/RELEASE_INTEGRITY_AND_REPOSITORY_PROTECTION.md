# Release integrity and GitHub repository protection

## Implemented workflow controls

The Cloudflare Pages workflow now performs the following in its manually approved production job:

1. Builds the Pages static artifact from the checked-out commit.
2. Creates a SHA-256 manifest for every file in `current-v1.1.0/pages-dist`.
3. Verifies the manifest before proceeding to the deployment credential gate.
4. Generates a GitHub build-provenance attestation for the Pages artifact using the pinned `actions/attest-build-provenance` action.
5. Limits `attestations: write` and `id-token: write` to the `build-and-deploy` job; the workflow and validation job retain read-only repository permissions.

The workflow still requires manual dispatch from `main`, the explicit `approve_production_deploy=true` input, the protected `production` environment and its Cloudflare secrets. This implementation does not initiate a deployment.

## How to verify a release

For a successful, approved deployment workflow run:

- Confirm the workflow run's head SHA is the reviewed release commit.
- Inspect the build-provenance attestation associated with the Pages artifact.
- Download the artifact or retained build evidence, where available, and verify its SHA-256 manifest before promotion or archival.
- Confirm the attestation subject paths correspond to the Pages output directory.
- Record the workflow URL, commit SHA, artifact/attestation reference, deployment URL, smoke-test result and approver in the release record.

The checksum step protects against accidental changes between manifest creation and the credential/deployment steps in that job. It is not a substitute for signature verification, immutable artifact storage, or an independently controlled release process.

## Current repository ruleset observation

On 5 December 2026, the repository's active branch ruleset named `DGTS` was readable. It currently enforces:
- prevention of branch deletion; and
- prevention of non-fast-forward updates.

The observed ruleset did not include pull-request review requirements, required status checks, or a merge queue. This is an observation of the ruleset returned by GitHub, not proof that no other organization/account policy exists. The connected GitHub integration could not read the legacy branch-protection endpoint (HTTP 403), and the available integration did not expose a ruleset mutation operation. No account-level protection setting was changed.

## Recommended owner-admin configuration

A repository owner with GitHub administration access should review and configure the following, testing compatibility with the authorised direct-to-main workflow before enabling enforcement:

- Require pull requests for routine contributions; allow a documented emergency/direct-commit exception only if the organisation explicitly needs it.
- Require at least one independent approval for PRs where team size permits.
- Require the latest successful Pages validation, Security Analysis and backend security checks as appropriate.
- Require approval of the most recent reviewable push and dismiss stale approvals.
- Require conversation resolution and restrict force pushes/deletion.
- Apply rules to administrators or use a documented, audited bypass group.
- Protect `production` with required reviewers, deployment branch restrictions to `main`, and environment-scoped Cloudflare secrets.
- Keep staging credentials and production credentials separate.
- Review Actions permissions and third-party action SHA pins periodically.

**Important:** The user has authorised direct commits and pushes to `main`. Do not turn on mandatory pull-request-only rules without reconciling that workflow with the repository owner. A policy that silently blocks authorised maintenance is not an acceptable change.

## Limitations and evidence

- Provenance is generated only when the manual production deployment job is actually run and reaches the attestation step.
- Ordinary push validation does not create the Pages artifact attestation.
- A workflow configuration commit is not proof that attestation succeeded.
- No deployment, Cloudflare resource creation, secrets change, branch ruleset mutation or environment approval change was performed as part of this implementation.
