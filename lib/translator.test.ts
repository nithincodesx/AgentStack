import { describe, expect, it } from "vitest";
import { listings } from "@/data/listings";
import { mergeInstallOutputs, translateInstall } from "./translator";

describe("install translator", () => {
  const listing = listings.find((item) => item.slug === "github");
  if (!listing) throw new Error("Missing GitHub fixture listing");

  it.each([
    ["copilot", ".vscode/mcp.json", "servers"],
    ["cursor", ".cursor/mcp.json", "mcpServers"],
    ["claude-code", "claude_desktop_config.json", "mcpServers"],
    ["codex", "config.toml", "[mcp_servers.github]"],
    ["windsurf", "mcp_config.json", "mcpServers"],
  ] as const)("creates expected install output for %s", (tool, filename, marker) => {
    const output = translateInstall(listing, tool);
    expect(output.filename).toBe(filename);
    expect(output.content).toContain(marker);
    expect({ filename: output.filename, content: output.content }).toMatchSnapshot();
  });

  const skill = listings.find((item) => item.slug === "pdf-processing");
  if (!skill) throw new Error("Missing skill fixture listing");
  it.each([
    ["copilot", ".github/skills/pdf-processing/SKILL.md"],
    ["cursor", ".cursor/skills/pdf-processing/SKILL.md"],
    ["claude-code", ".claude/skills/pdf-processing/SKILL.md"],
    ["codex", ".agents/skills/pdf-processing/SKILL.md"],
    ["windsurf", ".windsurf/skills/pdf-processing/SKILL.md"],
  ] as const)("creates the skill install path for %s", (tool, path) => {
    const output = translateInstall(skill, tool);
    expect(output.filename).toBe(path);
    expect(output.instructions).toContain(path);
    expect({ filename: output.filename, instructions: output.instructions }).toMatchSnapshot();
  });

  it("merges MCP servers into a valid Cursor configuration", () => {
    const selected = listings.filter((item) => item.slug === "github" || item.slug === "notion");
    const output = JSON.parse(mergeInstallOutputs(selected, "cursor")) as { mcpServers: Record<string, { command: string; args: string[]; env?: Record<string, string> }> };
    expect(Object.keys(output.mcpServers)).toEqual(["github", "notion"]);
    expect(output.mcpServers.github.env?.GITHUB_PERSONAL_ACCESS_TOKEN).toBe("<set GITHUB_PERSONAL_ACCESS_TOKEN>");
  });
});
