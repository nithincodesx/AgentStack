import type { Listing, ToolId } from "@/lib/listing-types";
import { toolLabels } from "@/lib/listing-types";

export interface InstallOutput {
  label: string;
  filename: string;
  content: string;
  instructions: string;
  available: boolean;
}

interface ServerConfig {
  command: string;
  args: string[];
  env?: Record<string, string>;
}

function commandFor(listing: Listing): string {
  return listing.install.command ?? (listing.install.npmPackage ? `npx -y ${listing.install.npmPackage}` : "");
}

export function hasInstallCommand(listing: Listing): boolean {
  return listing.type === "skill" || listing.type === "plugin" || Boolean(commandFor(listing));
}

export function getMcpConfigFilename(tool: ToolId): string {
  const filenames: Record<ToolId, string> = {
    copilot: ".vscode/mcp.json",
    cursor: ".cursor/mcp.json",
    "claude-code": "claude_desktop_config.json",
    codex: "config.toml",
    windsurf: "mcp_config.json",
  };
  return filenames[tool];
}

function serverConfig(listing: Listing): ServerConfig {
  const command = commandFor(listing);
  const config: ServerConfig = {
    command: command.startsWith("npx ") ? "npx" : "node",
    args: command.startsWith("npx ") ? command.slice(4).split(" ") : [command],
  };
  if (listing.requiredEnvVars.length) {
    config.env = Object.fromEntries(listing.requiredEnvVars.map((key) => [key, `<set ${key}>`]));
  }
  return config;
}

export function getSkillPath(slug: string, tool: ToolId): string {
  const folders: Record<ToolId, string> = {
    copilot: ".github/skills",
    cursor: ".cursor/skills",
    "claude-code": ".claude/skills",
    codex: ".agents/skills",
    windsurf: ".windsurf/skills",
  };
  return `${folders[tool]}/${slug}/SKILL.md`;
}

export function translateInstall(listing: Listing, tool: ToolId): InstallOutput {
  if (listing.type === "plugin") {
    const repoMatch = listing.install.repoUrl.match(/github\.com\/([^/]+\/[^/#]+)/);
    const repo = repoMatch ? repoMatch[1].replace(/\.git$/, "") : listing.install.repoUrl;
    return {
      label: toolLabels[tool],
      filename: "Claude Code plugin",
      content: `# In Claude Code:\n/plugin marketplace add ${repo}\n# then browse and install:\n/plugin\n\n# Or clone and load locally:\ngit clone ${listing.install.repoUrl}\nclaude --plugin-dir ./${listing.slug}\n`,
      instructions: "Plugins install inside Claude Code: add the repo as a marketplace, then pick the plugin from /plugin. Check the repo README for the exact plugin name and any setup it needs.",
      available: true,
    };
  }
  if (listing.type === "skill") {
    const path = getSkillPath(listing.slug, tool);
    const repoMatch = listing.install.repoUrl.match(/github\.com\/([^/]+\/[^/#]+)/);
    const oneCommand = repoMatch ? `npx -y skills add ${repoMatch[1].replace(/\.git$/, "")} --skill ${listing.slug} -y` : "";
    return {
      label: toolLabels[tool],
      filename: path,
      content: `${oneCommand ? `# One command\n${oneCommand}\n\n` : ""}# Or install manually\n\n1. Create \`${path.replace("/SKILL.md", "")}\` in your project.\n2. Add the skill's \`SKILL.md\` file at \`${path}\`.\n3. Restart or reload ${toolLabels[tool]} so it discovers the skill.\n`,
      instructions: `${oneCommand ? "Run the one-command install, or place the skill manually" : "Place the skill"} at ${path}. Keep any referenced files beside the SKILL.md file and verify them before use — run it through the AgentStack checker first.`,
      available: true,
    };
  }

  if (!hasInstallCommand(listing)) {
    return {
      label: toolLabels[tool],
      filename: "Installation details",
      content: `No verified local install command is available for ${listing.name}.\n\nSource: ${listing.githubUrl}`,
      instructions: "Review the upstream repository's installation guide before configuring this server. AgentStack will not invent a launch command.",
      available: false,
    };
  }

  const serverName = listing.slug;
  const server = serverConfig(listing);
  const env = server.env ?? {};
  const configs: Record<ToolId, InstallOutput> = {
    copilot: {
      label: toolLabels.copilot,
      filename: ".vscode/mcp.json",
      content: JSON.stringify({ servers: { [serverName]: server } }, null, 2),
      instructions: "Add this server to .vscode/mcp.json at your workspace root. Set required secrets in your environment before starting the server.",
      available: true,
    },
    cursor: {
      label: toolLabels.cursor,
      filename: ".cursor/mcp.json",
      content: JSON.stringify({ mcpServers: { [serverName]: server } }, null, 2),
      instructions: "Add this server to .cursor/mcp.json in your project. Restart Cursor after saving.",
      available: true,
    },
    "claude-code": {
      label: toolLabels["claude-code"],
      filename: "claude_desktop_config.json",
      content: `# One command (Claude Code)\nclaude mcp add ${serverName} -- ${server.command} ${server.args.join(" ")}\n\n# Or merge into config JSON\n${JSON.stringify({ mcpServers: { [serverName]: server } }, null, 2)}`,
      instructions: "Run the claude mcp add command, or merge the mcpServers entry into your Claude Code / Claude Desktop config. Set required secrets in your environment first.",
      available: true,
    },
    codex: {
      label: toolLabels.codex,
      filename: "config.toml",
      content: `[mcp_servers.${serverName}]\ncommand = "${server.command}"\nargs = [${server.args.map((arg) => JSON.stringify(arg)).join(", ")}]${Object.keys(env).length ? `\n\n[mcp_servers.${serverName}.env]\n${Object.entries(env).map(([key, value]) => `${key} = "${value}"`).join("\n")}` : ""}`,
      instructions: "Merge this entry into ~/.codex/config.toml. Restart Codex to load the MCP server.",
      available: true,
    },
    windsurf: {
      label: toolLabels.windsurf,
      filename: "mcp_config.json",
      content: JSON.stringify({ mcpServers: { [serverName]: server } }, null, 2),
      instructions: "Merge this entry into Windsurf's mcp_config.json, then restart Windsurf.",
      available: true,
    },
  };
  return configs[tool];
}

export function mergeInstallOutputs(listings: Listing[], tool: ToolId): string {
  const mcpListings = listings.filter((listing) => listing.type === "mcp");
  const skillListings = listings.filter((listing) => listing.type === "skill");
  const servers = mcpListings.reduce<Record<string, ServerConfig>>((result, listing) => {
    result[listing.slug] = serverConfig(listing);
    return result;
  }, {});
  if (tool === "codex") return mcpListings.map((listing) => translateInstall(listing, tool).content).join("\n\n") || "# No MCP servers selected\n";
  return JSON.stringify(tool === "copilot" ? { servers } : { mcpServers: servers }, null, 2);
}
