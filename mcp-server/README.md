# AgentStack MCP server

This self-contained TypeScript package exposes AgentStack's catalog, installation
translator, skill converter, and static/repository skill checker through the
official Model Context Protocol SDK over stdio. It uses the real shared logic
and committed catalog data copied into `src/`; repository checks call GitHub's
public API and do not execute fetched skill content or scripts.

## Build and run

Requires Node.js 20.9+ and npm.

```powershell
npm install
npm run build
node dist/server.js
```

Configure the MCP client to launch `node` with `dist/server.js` as its argument.
The server communicates only over stdin/stdout; diagnostics are written to
stderr.

After publishing, a client can launch the package directly with `npx -y
@agentstack/mcp-server`; the package provides the `agentstack-mcp-server` bin.

## Tools

- `search_listings`: filter the full catalog by text, type, tool, or category.
- `get_listing`: retrieve a catalog listing by slug.
- `get_install_config`: render installation instructions for a listing/tool.
- `check_skill_security`: analyze supplied skill markdown and optional related files.
- `check_repo_skill`: analyze `SKILL.md` files and referenced scripts in a public GitHub repository, or a supplied file snapshot for offline checks.
- `build_stack`: combine MCP server install configuration for selected listings.
- `convert_skill`: convert skill conventions and paths between supported tools.

The checker is a deterministic static analysis aid, not a sandbox or proof of
safety. Review source code, commands, and permissions before installation.

## End-to-end client test

`npm run test-client` builds the package, launches the server as a child process
through stdio, lists its tools, invokes all seven tools with sample inputs, and
exits nonzero on any failure. Its repository-check sample uses a local file
snapshot; live `repoUrl` checks use GitHub's public API.
