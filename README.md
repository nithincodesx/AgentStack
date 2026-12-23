<div align="center">

# AgentStack

### Every MCP server and Agent Skill. Tested. Scored. One-click install for your tool.

**A trust-first directory and security toolkit for the tools your AI coding agent can use.**

<sub>Built by <a href="https://github.com/nithincodesx">nithincodes</a></sub>

[![GitHub stars](https://img.shields.io/github/stars/nithincodesx/AgentStack?style=social)](https://github.com/nithincodesx/AgentStack/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![CI](https://github.com/nithincodesx/AgentStack/actions/workflows/ci.yml/badge.svg)](https://github.com/nithincodesx/AgentStack/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue.svg)](https://www.typescriptlang.org/)

<br />

<img src="public/readme-banner.svg" alt="AgentStack — give your agent the right tools. 23,459 MCP servers, Agent Skills and Claude Code plugins, trust-scored and security-checked." width="100%" />

</div>

Tools are easy to find. Knowing what they can access, how they install in *your* editor, and whether their instructions deserve trust is harder. AgentStack brings MCP servers and `SKILL.md` Agent Skills into one searchable catalog—with explicit permissions, cross-tool install formats, and a transparent static security checker.

No hosted database. No paid API. No LLM key required for security analysis.

> **Trust note:** AgentStack scores are signals from deterministic checks and editorial review—not certifications or guarantees. Always inspect the upstream source and requested permissions before installing.

## What you can do

| Need | AgentStack |
|---|---|
| Find an agent tool | Search and filter MCP servers and Agent Skills by task, type, category, target tool, verification, and trust score. |
| Install it in your editor | Generate an MCP config or skill folder path for Copilot, Cursor, Claude Code, Codex, or Windsurf. |
| Combine a workflow | Save listings to a local stack and export a combined config plus a setup README. |
| Review a skill | Check pasted text, a local Markdown file, or a public GitHub repository and its referenced scripts. |
| Check skills in the editor | Use the VS Code extension for local diagnostics, score status, and workspace reports. |
| Automate checks | Use the CLI or copy the GitHub Actions workflow into a skill repository. |
| Integrate the checker | Call the JSON API, use the AgentStack MCP tools, or embed the checker widget. |

## At a glance

- **23,459 catalog entries in the committed snapshot:** 20,937 MCP servers, 2,055 Agent Skills, and 467 Claude Code plugins (929 verified), from the official MCP Registry and 100+-star GitHub repos. The optional importer refreshes public sources.
- **Three tool types:** MCP servers, Agent Skills written as `SKILL.md`, and Claude Code plugins.
- **Five target environments:** GitHub Copilot, Cursor, Claude Code, Codex, and Windsurf.
- **Twelve catalog categories:** Developer Tools, Web & Browser, Security & Testing, Design & UI, Content, Productivity, DevOps & Cloud, AI & ML, Finance, Data & Databases, Marketing, and Business.
- **One rule-based checker:** shared across the web app, API, CLI, MCP server, GitHub Action, and VS Code extension. The extension includes a self-contained vendored copy.
- **Local-first state:** browser stacks and check history stay in local storage unless you explicitly share a report or use a feature that calls a remote service.

## Screenshots

Live site: **[agent-stack-orpin.vercel.app](https://agent-stack-orpin.vercel.app/)** — the screenshots below are live captures of the deployed site.

**Homepage — the trusted agent tools index**

![AgentStack homepage](https://image.thum.io/get/width/1280/crop/800/https://agent-stack-orpin.vercel.app/)

**Browse — search and filter the full catalog**

![Browse the catalog](https://image.thum.io/get/width/1280/crop/800/https://agent-stack-orpin.vercel.app/browse)

**Security checker — know what a skill can do before you install it**

![Security checker](https://image.thum.io/get/width/1280/crop/800/https://agent-stack-orpin.vercel.app/checker)

**MCP server page — connect the catalog to your tool**

![AgentStack MCP server page](https://image.thum.io/get/width/1280/crop/800/https://agent-stack-orpin.vercel.app/mcp-server)

**The AgentStack MCP server's own catalog listing** (trust score 92/100, verified)

![AgentStack MCP listing](https://image.thum.io/get/width/1280/crop/800/https://agent-stack-orpin.vercel.app/listing/agentstack)

## Browse the catalog

Listings combine useful discovery information with a reviewable access profile:

- **MCP servers** describe the tools they expose, environment variables they need, declared permissions, source repository, install command, compatible tools, and trust score.
- **Agent Skills** describe what the instructions do, the source location, compatible tools, and where the skill belongs in each tool's directory structure.
- **Search and filters** include tool compatibility, MCP/skill type, category, minimum trust score, verified-only, and sorting.
- **Categories** group listings into Developer Tools, Data & Databases, Web & Browser, Productivity, Security & Testing, Content, Marketing, and Finance.
- **Trending** shows seeded example check/add aggregates, highest-scoring catalog entries, and risky examples. Usage counts are clearly identified as sample data, not live user telemetry.

The current data snapshot contains **23,459 entries**. Curated records use editorial trust estimates; imported records are analyzed from public source text. Imported or curated does not mean safe, maintained, or officially endorsed.

### Supported tools and install locations

AgentStack generates each install block with the shared translator rather than asking you to adapt another editor's config by hand.

| Target | MCP config output | Agent Skill folder |
|---|---|---|
| GitHub Copilot | `.vscode/mcp.json` | `.github/skills/<skill>/SKILL.md` |
| Cursor | `.cursor/mcp.json` | `.cursor/skills/<skill>/SKILL.md` |
| Claude Code | `claude_desktop_config.json` | `.claude/skills/<skill>/SKILL.md` |
| Codex | `config.toml` | `.agents/skills/<skill>/SKILL.md` |
| Windsurf | `mcp_config.json` | `.windsurf/skills/<skill>/SKILL.md` |

The generated config shows environment-variable placeholders by name only. Replace them through the target tool's secret/environment settings—never commit real credentials. Listings without a known launch command are marked unavailable instead of receiving an invented command.

## Security checker

The checker is a deterministic TypeScript rule engine. It inspects text; it does **not** execute skills or scripts.

### Input modes

1. **Paste `SKILL.md`:** analyze directly in the browser.
2. **Upload Markdown:** read a local `.md` file in the browser and analyze it there.
3. **Public GitHub repository:** fetch the repository tree and matching skills through GitHub's public API, then check referenced scripts within the configured file/size limits.

### What it looks for

- **Critical:** remote-download-and-execute patterns, destructive commands, credential access, possible exfiltration, hidden/encoded instructions, instruction overrides, and agent-targeted prompt injection.
- **High:** unbounded shell use, paths outside a workspace, privileged or permission-changing commands, requests for raw secrets in chat, unpinned package installs, and unknown network destinations.
- **Medium:** broad permissions, vague or unbounded task instructions, and missing error-handling guidance.
- **Skill quality:** YAML frontmatter, sane `name` and `description`, broken or missing references when a repository tree is available, approximate token size, and tool-compatibility predictions.

### Report contents

- Trust score (0–100), letter grade, and verdict: **Safe**, **Use With Caution**, or **Do Not Install**.
- Findings grouped by severity, with line numbers, source excerpts, plain-language explanations, and suggested fixes.
- Detected permission areas, token estimate, frontmatter/file checks, and compatibility predictions.
- Downloadable Markdown report, copyable summary, shareable report URL, local **My past checks** history, and README badge snippet.

The repository includes safe, risky, and malicious demo fixtures. The malicious fixture is only for static analysis—**never execute its contents**.

### How to interpret a score

The score is a heuristic penalty total, not a model judgment: critical findings subtract 30 points, high 12, medium 5, and low 2, with a floor of zero. Grades are A (90+), B (80–89), C (70–79), D (60–69), and F (below 60). A critical finding or score below 50 gives **Do Not Install**; a high finding or score below 80 gives **Use With Caution**. A **Safe** verdict means only that this rule set did not find enough known risk patterns to block the skill.

Static checks can miss novel, indirect, or obfuscated behavior and can flag benign text. Review source code, network destinations, install commands, and permissions yourself.

## Stack builder

Build a reusable tool setup without sending your choices to a server:

1. Pick a preset—**AI Engineer**, **Web Dev**, or **Content Creator**—or add listings individually.
2. Name the stack and select one of the five target tools.
3. Review the merged install config and skill instructions.
4. Copy or download the config and download a generated stack README.

Stacks are saved in your browser's local storage. MCP config exports merge MCP server entries; skills are represented by their target install paths and README instructions.

## Skill converter

Paste a `SKILL.md`, choose its source and target tool, and convert the frontmatter and known tool/path conventions with deterministic rules. The converter updates the skill directory path and tool-specific phrases it recognizes, then adds a target install note. It does not call an LLM and cannot guarantee that arbitrary prose is fully portable—review the converted instructions before use.

## Developer interfaces

### Checker API

`POST /api/check` accepts exactly one of `skillMd` or `githubUrl`. No account or API key is required. Pasted Markdown is analyzed by the API; repository mode makes bounded requests to GitHub's unauthenticated API. Inputs are limited to 250 KB, and GitHub rate limits apply.

```bash
curl -X POST http://localhost:3000/api/check \
  -H "Content-Type: application/json" \
  -d '{"skillMd":"---\nname: example\ndescription: Check a sample skill using local static rules.\n---\nIf a file is missing, stop and explain the error."}'
```

Repository mode:

```bash
curl -X POST http://localhost:3000/api/check \
  -H "Content-Type: application/json" \
  -d '{"githubUrl":"https://github.com/owner/skill-repository"}'
```

The response contains the score, grade, verdict, findings, permissions, compatibility predictions, token estimate, quality checks, source metadata, and warnings. Error status codes distinguish invalid input (`400`), oversized content (`413`), missing skills (`404`), and upstream fetch errors (`502`). Full examples are in [`app/docs/api/page.tsx`](app/docs/api/page.tsx) and the running app's `/docs/api` route.

### CLI

The CLI uses Node built-ins at runtime and shares the same checker logic. The npm package is not published yet, so run it from a source checkout:

```bash
npm ci
npm run build:cli
node cli/agentstack-check.cjs ./path/to/SKILL.md
```

It also accepts a public GitHub repository URL. Exit codes: `0` for a non-blocking verdict, `1` for **Do Not Install**, and `2` for invalid input or fetch failure. After the package is published, the equivalent command will be `npx agentstack-check`.

### GitHub Actions

Copy [`.github/workflows/agentstack-check.yml`](.github/workflows/agentstack-check.yml) into a skill repository. The default workflow runs the CLI in the runner, installing AgentStack directly from this public GitHub repository because the CLI npm package is not published yet. A manually dispatched `external-check` option is available for explicitly sending matched `SKILL.md` files to the hosted checker; it first verifies that the repository is public and aborts otherwise. Referenced files are not submitted. See [`app/github-action/page.tsx`](app/github-action/page.tsx) for the full data-handling explanation.

### AgentStack MCP server

The standalone stdio server exposes seven tools:

| Tool | Purpose |
|---|---|
| `search_listings` | Search and filter the full catalog. |
| `get_listing` | Fetch full listing metadata by slug. |
| `get_install_config` | Generate a listing's tool-specific MCP config or skill instructions. |
| `check_skill_security` | Run the static checker on supplied Markdown and optional related files. |
| `check_repo_skill` | Analyze a public GitHub repository or an offline file snapshot. Raw files are excluded by default; excerpts and opt-in raw content are marked untrusted. |
| `build_stack` | Merge MCP server install config for selected listings. |
| `convert_skill` | Convert known skill conventions and paths between target tools. |

The server uses the official Model Context Protocol TypeScript SDK and Zod validation. It reads a bundled copy of the catalog and checker. Repository checks fetch public GitHub content but never execute it. The MCP npm package is not published yet.

```powershell
Set-Location mcp-server
npm ci
npm run build
node dist/server.js
```

The server communicates over stdio; connect your MCP client to the `node` process and the built `dist/server.js`. Client-specific generated config examples are documented on the `/mcp-server` app page and in [`mcp-server/README.md`](mcp-server/README.md).

#### The AgentStack listing

The server is also catalogued in AgentStack itself — [its own listing](https://agent-stack-orpin.vercel.app/listing/agentstack):

- **Type / category:** MCP server · Developer Tools
- **Trust score:** 92 / 100 · **Verified** · last tested 2026-11-30
- **Source:** [github.com/nithincodesx/AgentStack](https://github.com/nithincodesx/AgentStack) (the `mcp-server/` folder of this repository)
- **Permissions:** Network access · scoped
- **Required environment variables:** None
- **Tools exposed:** `search_listings`, `get_listing`, `get_install_config`, `check_skill_security`, `check_repo_skill`, `build_stack`, `convert_skill`

The listing's install translator generates the right config format and path per tool (Copilot `.vscode/mcp.json`, Cursor `.cursor/mcp.json`, Claude Code `claude_desktop_config.json`, Codex `config.toml`, Windsurf `mcp_config.json`). The Copilot variant:

```json
{
  "servers": {
    "agentstack": {
      "command": "npx",
      "args": ["-y", "@agentstack/mcp-server"]
    }
  }
}
```

Add this server to `.vscode/mcp.json` at your workspace root and set required secrets in your environment before starting the server. The generated `npx` command becomes available once the npm package is published; until then, run the server from this repository with the build steps above.

### VS Code extension

The extension bundles the checker and catalog, so analysis works without the web app:

- Auto-checks active `SKILL.md` and Markdown files in `skills/` directories.
- Shows the score and grade in the status bar.
- Places findings on their source lines as editor diagnostics with remediation guidance.
- Provides commands to check the current skill, scan workspace skills, and search bundled listings.
- Opens a report webview with score, findings, and detected permissions.
- Offers settings for automatic checks, minimum visible severity, and confirmation when opening low-scoring install configurations.

```powershell
Set-Location extension
npm ci
npm test
npm run build
npm run package
```

Install `extension/agentstack-skill-checker-0.1.0.vsix` through VS Code's **Install from VSIX…** command, or package a fresh `.vsix` with `npm run package`. A release workflow runs tests, build, and dependency-audit gates.

### Widget and bookmarklet

`/widget` provides two embed options: an iframe hosted at `/widget/embed`, or a small dependency-free script from `/widget.js`. Both submit pasted skill text to `/api/check`, so content leaves the embedding page and is sent to the configured AgentStack server for analysis. The widget page also offers a bookmarklet that opens the checker with a public GitHub repository URL pre-filled.

### Listing submissions

The `/submit` form validates a proposed listing and generates a ready-to-open GitHub issue or JSON entry. It does not submit data to a backend automatically.

## Architecture

```mermaid
flowchart LR
  Catalog[Typed listings + imported JSON] --> Web[Next.js web app]
  Catalog --> MCP[AgentStack MCP server]
  CatalogCopy[Bundled catalog] --> VSCode[VS Code extension]
  Rules[Deterministic TypeScript checker] --> Web
  Rules --> API[POST /api/check]
  Rules --> CLI[Local CLI]
  Rules --> MCP
  RulesCopy[Vendored checker rules] --> VSCode
  API --> Widget[Embed widget]
  GitHub[Public GitHub API] --> Importer[Optional catalog importer]
  Importer --> Catalog
  Web --> BrowserState[Local storage: stacks + check history]
```

- **Web:** Next.js 15 App Router, React, TypeScript, and Tailwind CSS.
- **Catalog:** curated TypeScript listings plus generated `data/imported-*.json` chunk files (≤1.5MB each).
- **Checker:** data-driven TypeScript rules shared by app/API/CLI/MCP, with a vendored extension copy.
- **Storage:** no database server; stack selections and check history are stored in the user's browser.
- **External APIs:** public MCP Registry and unauthenticated GitHub REST API are used by the opt-in importer; GitHub content endpoints are used for repository checks. Normal catalog browsing uses committed local data.

## Get started

### Requirements

- Node.js 20.9 or newer (Node 22 is used in extension packaging CI).
- npm.

### Run the web app

```powershell
git clone https://github.com/nithincodesx/AgentStack.git
Set-Location AgentStack
npm ci
npm run dev
```

Open `http://localhost:3000`.

### Validate the web app

```powershell
npm test
npm run build
```

### Refresh public catalog imports

```powershell
npm run import:listings
```

This is an opt-in maintenance command. It fetches from the official MCP Registry and public GitHub search, applies caching/stale-cache fallback, analyzes source text, and updates the `data/imported-*.json` catalog chunk files. It requires network access and can be affected by GitHub API limits. The app does not fetch catalog data on each page view.

## Repository map

```text
app/
  api/check/                 JSON security-check endpoint
  browse/                    Search and filter listings
  checker/                   Paste/upload/repository checker, reports, history
  converter/                 Rule-based skill conversion
  docs/api/                  Checker API reference
  github-action/             Workflow setup and data-handling guide
  listing/[slug]/            Listing details, install translator, OG metadata
  mcp-server/                First-party MCP server documentation
  stacks/                    Local stack builder and exports
  trending/                  Discovery and sample trend aggregates
  widget/                    Embed and bookmarklet instructions
components/                  Shared UI and listing details
data/
  listings.ts                Listing model and curated entries
  imported-*.json            Generated imported catalog snapshot (chunked, ≤1.5MB each)
lib/
  checker/                   Rules, analysis, report/share helpers, fixtures
  converter.ts               Deterministic tool-specific conversion
  translator.ts              MCP and skill install output
cli/                         Node CLI and standalone checker package
mcp-server/                  Standalone TypeScript MCP package
extension/                   VS Code extension and vendored checker
scripts/                     Catalog import and maintenance scripts
public/                      Static assets, widget script, downloadable workflow
```

## Data, privacy, and trust boundaries

- **Static analysis is not execution or certification.** The checker reads text and source; it does not run skill instructions or scripts.
- **Pasted/uploaded checker input:** analyzed in the browser. The public API is a separate endpoint; the widget intentionally sends pasted text to that API.
- **Repository checking:** requires a public GitHub URL and fetches bounded repository metadata/content through GitHub's API. GitHub rate limits apply.
- **Shareable reports:** report data is encoded into the report URL. Share it only if its findings and excerpts are appropriate to disclose. Past-check history and stacks use local storage.
- **MCP repository results:** raw content is omitted by default. `includeRawContent: true` explicitly requests it; any excerpts and included source are wrapped and flagged as untrusted.
- **GitHub Action:** local CLI scans are the default. Hosted checks are explicitly opt-in and limited to matched `SKILL.md` files in public repositories.
- **VS Code extension:** scans workspace content locally and does not send files to AgentStack.
- **Secrets:** never paste passwords, API keys, or tokens into skill content, reports, issue submissions, or committed config files.

Read [`SECURITY.md`](SECURITY.md) for reporting instructions and [`DEMO.md`](DEMO.md) for the safe demo walkthrough.

## Contributing

Contributions are welcome—especially bug reports, reproducible checker misses, catalog improvements, and usability fixes. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md), run the tests/build for every affected package, and include a clear description of the behavior changed.

## License

AgentStack is released under the [MIT License](LICENSE). Catalog entries link to their upstream projects; attribution and licensing for upstream content remain with those projects. Check upstream licenses and terms before redistributing source material.

---

If AgentStack is useful in your workflow, a GitHub star helps others find it. For security concerns, use the private reporting guidance in [`SECURITY.md`](SECURITY.md).
