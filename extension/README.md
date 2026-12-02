# AgentStack Skill Checker for VS Code

Run AgentStack's static skill checks directly in VS Code. This extension vendors its own checker implementation and complete listing catalog; it does not depend on the AgentStack web app or make network requests to analyze a skill.

## Features

- Automatically check the active `SKILL.md` or Markdown files inside a `skills/` folder.
- Show score and grade in the status bar: A/B green, C yellow, D/F red.
- View exact-line findings in the Problems panel, with explanations and suggested fixes.
- Run **AgentStack: Check This Skill** or recursively **AgentStack: Check Workspace Skills**.
- Review a score gauge, findings, and detected permissions in the report view.
- **AgentStack: Search Listings** searches the bundled catalog and opens install notes/configuration in a new untitled editor.
- Optionally require confirmation before opening configuration for listings scoring below 40.

### Screenshots

> **Screenshot placeholder — Skill report:** add a capture of the report gauge, findings, and permissions here.

> **Screenshot placeholder — Editor diagnostics:** add a capture of the score status bar and inline diagnostics here.

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `agentstack.enableAutoCheck` | `true` | Automatically check the active `SKILL.md` or Markdown files in `skills/` folders. |
| `agentstack.minSeverity` | `low` | Minimum finding severity in the Problems panel (`critical`, `high`, `medium`, `low`). |
| `agentstack.blockInstallOnCritical` | `true` | Show a modal confirmation before opening a listing's install configuration when its score is below 40. |

## Commands

- **AgentStack: Check This Skill** — check the active Markdown document.
- **AgentStack: Check Workspace Skills** — recursively scan matching Markdown files in the workspace; review the summary in the AgentStack output channel and the report webview.
- **AgentStack: Search Listings** — search the bundled MCP and skill catalog, then open a starter config or install notes in a new editor.

## Development

Requires Node.js 20+ and npm.

```powershell
Set-Location extension
npm install
npm test
npm run compile
npm run package
```

`npm run compile` type-checks the extension and bundles it into `dist/extension.js`. `npm run package` creates an installable `.vsix` with `vsce`.

The checker in `src/checker/` and listing data in `src/catalog/` are vendored copies. Update them deliberately when the web app's checker or catalog changes; this extension has no runtime dependency on the web app.
