# Changelog

## v3.0.1 — Security fixes

- Changed the GitHub Action to scan skills locally by default. Hosted checks now require explicit opt-in, verify the repository is public, and submit only matched `SKILL.md` files; documented the data flow.
- Hardened MCP repository-check results so raw external content is excluded by default and any returned excerpts/full files are explicitly marked as untrusted.
- Pinned GitHub Actions to immutable commit SHAs and reduced release permissions.
- Updated the extension test/build/packaging toolchain to patched versions; the unchanged test suite passes on Vitest 5. Added a zero-advisory runtime dependency release gate and a separate non-blocking full-tree audit report.
- Kept the reusable local-first workflow runnable before npm publication by resolving the CLI from this public repository; no skill contents are sent during the local scan.

## v3.0.0 — AgentStack MCP, editor, and discovery

- Added the AgentStack MCP server, exposing catalog search, install translation, skill checks, repository checks, stack export, and skill conversion over stdio.
- Added the VS Code extension with local automatic checks, status bar scores, editor diagnostics, workspace reports, and bundled listing search.
- Added the checker widget, iframe embed, standalone JavaScript embed, and GitHub bookmarklet.
- Added trending and discovery views, first-party MCP listing documentation, per-listing MCP call samples, and home-page integration previews.
- Added launch documentation, contributing and security policies, and the MIT license.

## v2.0.0 — Catalog expansion and developer API

- Expanded the directory with cached, scored imports from the official MCP Registry and public GitHub topic search.
- Added the public `POST /api/check` endpoint and the `agentstack-check` Node CLI.
- Added API documentation and a copy-ready GitHub Actions workflow for scanning skill pull requests.
- Added shareable checker reports, local browser history, dynamic report social cards, and per-listing Open Graph images.
- Added the Vercel deployment configuration, sitemap entries, and a malicious-fixture demo flow.

## v1.0.0 — Initial release

- Built the trust-first MCP server and Agent Skill directory with curated listings, filters, tool-aware install translation, and local stack exports.
- Added rule-based skill conversion, submissions, and static security analysis with demo fixtures.
- Added the responsive Next.js App Router UI, tests, and setup and architecture documentation.
