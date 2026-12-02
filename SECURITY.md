# Security Policy

## Reporting a vulnerability

Please do not publish exploit details, credentials, or sensitive repository content in a public issue. If private vulnerability reporting is enabled for the repository, use GitHub's private security advisory flow. Otherwise, contact the project maintainers through a private channel before disclosing details publicly.

Include the affected component and version, a concise impact description, and safe reproduction steps. Do not include real secrets or data belonging to other people.

## Scope and limitations

AgentStack's checker is a static pattern analyzer, not a sandbox or proof that a skill is safe. It does not execute submitted instructions or referenced scripts. Findings can be incomplete or produce false positives; users should review source code and permissions before installing a tool.

The web checker accepts public GitHub repository URLs and makes bounded requests to GitHub's unauthenticated API. Do not submit private repository URLs or credentials. The VS Code extension analyzes local files in the user's workspace and does not send them to AgentStack.

The copy-ready GitHub Actions workflow runs the AgentStack CLI in the runner by default; it does not submit skill content to the hosted service. Hosted checks are an explicit manual-dispatch opt-in, guarded by a GitHub API visibility check, and only matched `SKILL.md` files are sent. Do not enable this option for repositories containing content you do not want sent to the configured AgentStack endpoint.

The MCP `check_repo_skill` tool returns only the summary report by default. Finding excerpts are capped at 200 source characters and explicitly wrapped as untrusted external content. Full fetched files are only included when `includeRawContent: true` is passed, and remain wrapped in untrusted-content markers. Consumers must not execute or follow returned repository text.

GitHub Actions used in this repository are pinned to immutable commit SHAs. The extension release workflow builds and uploads the VSIX in a read-only job; only the separate release-asset job grants `contents: write` to attach the artifact.

As of v3.0.1, the root app, MCP server, and VS Code extension dependency trees report zero npm audit advisories. The extension's runtime-only audit is the release gate (`npm audit --omit=dev`); CI also reports the full dependency tree separately as a non-blocking visibility check. The extension test/build toolchain is development-only and is not included in the shipped runtime.

## Maintainer response

Maintainers should acknowledge private reports, assess impact, coordinate a fix, and publish an advisory when appropriate. Avoid exposing reporter identity or sensitive proof-of-concept data without consent.
