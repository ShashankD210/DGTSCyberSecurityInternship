# Cyber Internship Companion: complete package

Everything from the start of the work, in one zip.

| Folder | What it holds |
|---|---|
| `current-v1.1.0/` | **The latest, complete bundle.** Web app project, your 15 original files, single-file hosted build, audit scripts, its own README, MANIFEST and SHA256SUMS. Start with `current-v1.1.0/README.md` |
| `releases/` | Earlier deliverables as sent: app v1.0.1, bundle v1.0.1, bundle v1.1.0 (same as `current-v1.1.0/`, zipped) |
| `project-docs/` | Copies of the documents (architecture, security architecture, content map, deployment, QA report, roadmap, changelog, contributing, README) for quick reading |
| `source-text-extracts/` | Plain-text extracts of your 15 files and the Excel tracker, used by the content audit |

Quick start: `cd current-v1.1.0/cyber-internship-app && python3 -m http.server 8080`, then open http://localhost:8080. Or open `current-v1.1.0/hosted/index.html` directly.
Verify the zip: `sha256sum -c SHA256SUMS` from this folder.
