# Software bill of materials and supply-chain assurance

## Purpose

The repository's security workflow generates a CycloneDX JSON software bill of materials (SBOM) for the static application dependencies. The SBOM is an inventory for review and vulnerability triage; it is not proof that a component is vulnerability-free, that the deployed artifact is identical, or that the project is compliant with a framework.

## Automated CI controls

On pushes and pull requests targeting `main`, and on the scheduled security run, the security workflow:

1. Installs application dependencies from the committed lockfile using `npm ci`.
2. Runs `npm audit --audit-level=high`; high and critical dependency advisories fail the job.
3. Generates CycloneDX JSON using the npm CLI bundled with the Node.js 24 runner.
4. Parses the generated JSON and checks that it identifies the CycloneDX format and contains a component inventory.
5. Uploads the SBOM as a workflow artifact named with the exact commit SHA, retained for 30 days.

The artifact is attached to the workflow run, not committed to the repository. Download it from the successful Security Analysis run's Artifacts section. An artifact is available only after the job succeeds.

## Release and operational procedure

- Preserve the workflow run URL, commit SHA, SBOM artifact and dependency-audit result in the release evidence record.
- Review component names, versions, package URLs and licenses before external distribution.
- Re-run the workflow after dependency updates; do not reuse an SBOM from a different commit.
- Treat the SBOM as sensitive operational metadata: share only with people who need it.
- Investigate advisories using upstream maintainer guidance; update and test dependencies rather than suppressing findings without a documented exception.
- Keep GitHub Actions pinned to full commit SHAs and review pin updates.
- Protect the default branch, require relevant status checks, and restrict production environment secrets to approved deployment workflows.
- Do not put credentials, tokens, private URLs or personal learner data in SBOM metadata or workflow logs.

## Scope and limitations

The current SBOM describes the npm dependency graph for `current-v1.1.0/cyber-internship-app`. It does not inventory the GitHub-hosted runner, browser, operating system, Cloudflare infrastructure, Supabase services, externally loaded resources, or all files copied into the Pages artifact. It is not signed and is not a provenance attestation. A future release pipeline should bind a generated SBOM to the exact built artifact and publish signed provenance/attestations after the repository has a reviewed release-signing design.

## Evidence status

Do not record SBOM generation as passed until the Security Analysis workflow run for the relevant commit completes successfully and the artifact is visible. A workflow configuration change alone is not execution evidence.
