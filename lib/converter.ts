import type { ToolId } from "@/lib/listing-types";
import { toolLabels } from "@/lib/listing-types";
import { getSkillPath } from "@/lib/translator";

const skillDirectories: Record<ToolId, string> = {
  copilot: ".github/skills",
  cursor: ".cursor/skills",
  "claude-code": ".claude/skills",
  codex: ".agents/skills",
  windsurf: ".windsurf/skills",
};

function normalizeFrontmatter(source: string): { frontmatter: string; body: string } {
  const match = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
  if (!match) return { frontmatter: "", body: source.trim() };
  return { frontmatter: match[1], body: source.slice(match[0].length).trim() };
}

function yamlScalar(value: string): string {
  return JSON.stringify(value);
}

export function convertSkill(source: string, from: ToolId, to: ToolId): string {
  const { frontmatter, body } = normalizeFrontmatter(source);
  const values = new Map<string, string>();
  for (const line of frontmatter.split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (match) values.set(match[1], match[2].trim().replace(/^["']|["']$/g, ""));
  }
  const name = values.get("name") || "converted-skill";
  const description = values.get("description") || `Instructions for ${name}`;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "converted-skill";
  const targetPath = getSkillPath(slug, to);
  const frontmatterLines = frontmatter ? frontmatter.split(/\r?\n/) : [];
  const nameIndex = frontmatterLines.findIndex((line) => /^name:\s*/.test(line));
  if (nameIndex >= 0) frontmatterLines[nameIndex] = `name: ${yamlScalar(name)}`;
  else frontmatterLines.unshift(`name: ${yamlScalar(name)}`);
  const descriptionIndex = frontmatterLines.findIndex((line) => /^description:\s*/.test(line));
  if (descriptionIndex >= 0) {
    const descriptionLine = frontmatterLines[descriptionIndex];
    if (!/^description:\s*[>|][-+]?\s*$/.test(descriptionLine)) frontmatterLines[descriptionIndex] = `description: ${yamlScalar(description)}`;
  } else {
    frontmatterLines.push(`description: ${yamlScalar(description)}`);
  }
  let convertedFrontmatter = frontmatterLines.join("\n");
  let converted = body;

  for (const tool of Object.keys(skillDirectories) as ToolId[]) {
    if (tool === to) continue;
    const escaped = skillDirectories[tool].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    converted = converted.replace(new RegExp(escaped, "g"), skillDirectories[to]);
    convertedFrontmatter = convertedFrontmatter.replace(new RegExp(escaped, "g"), skillDirectories[to]);
  }
  converted = converted
    .replace(/\bClaude Desktop\b/g, toolLabels[to])
    .replace(/\bClaude Code\b/g, toolLabels[to])
    .replace(/\bCursor rules?\b/gi, `${toolLabels[to]} skill instructions`)
    .replace(/\bCopilot instructions?\b/gi, `${toolLabels[to]} skill instructions`);
  const compatibilityNote = `## Installation for ${toolLabels[to]}\n\nSave this file as \`${targetPath}\`. Keep referenced scripts and assets in the same skill directory.`;
  const sourceNote = from === to ? "" : `\n\n> Converted from ${toolLabels[from]} conventions to ${toolLabels[to]}. Review tool-specific instructions before use.`;

  return `---\n${convertedFrontmatter}\n---\n\n${converted}${sourceNote}\n\n${compatibilityNote}\n`;
}
