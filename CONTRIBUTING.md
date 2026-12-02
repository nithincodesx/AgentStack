# Contributing

Thank you for helping improve AgentStack. Contributions should keep the product focused on MCP servers, agent skills, and the tools needed to inspect and use them.

## Development setup

1. Install Node.js 20.9 or newer.
2. Install root dependencies with `npm install`.
3. Start the web app with `npm run dev`.
4. Run `npm test` and `npm run build` before submitting web changes.

The MCP server and VS Code extension are separate packages. For changes in those directories, follow their local README and run their package tests/builds as well.

## Change expectations

- Keep changes focused and preserve existing tool install behavior.
- Do not add a paid API or required hosted database.
- Keep checker rules deterministic, line-specific, and explainable. Never execute submitted skill content or scripts.
- Add focused tests for new behavior and update directly related documentation.
- Do not add credentials, private data, or generated cache files.
- For catalog contributions, link to the public upstream source and distinguish editorial estimates from checked evidence.

## Validation

```bash
npm test
npm run build
```

For the MCP server:

```bash
cd mcp-server
npm test
npm run build
npm run test:client
```

For the VS Code extension:

```bash
cd extension
npm test
npm run compile
```

Open a pull request with a concise description, the affected package(s), and the commands you ran. Never include a live API key or secret in tests or examples.
