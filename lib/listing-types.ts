/**
 * Listing types + constants with NO catalog data import, so client
 * components can use them without bundling thousands of listings.
 * data/listings.ts re-exports everything here.
 */
export type ListingType = "mcp" | "skill" | "plugin";
export type ToolId = "copilot" | "cursor" | "claude-code" | "codex" | "windsurf";
export type Permission = "filesystem" | "shell" | "network" | "browser" | "database";

export interface Listing {
  id: string;
  slug: string;
  name: string;
  description: string;
  type: ListingType;
  category: string;
  tags: string[];
  githubUrl: string;
  author: string;
  stars: number;
  toolsExposed: string[];
  requiredEnvVars: string[];
  permissions: Permission[];
  compatibleTools: ToolId[];
  install: { npmPackage?: string; command?: string; repoUrl: string };
  trustScore: number;
  lastTested: string;
  verified: boolean;
  /** Correct icon: GitHub owner avatar (remote URL, never a downloaded file). */
  iconUrl?: string;
  /** Listed in the official MCP Registry (registry.modelcontextprotocol.io). */
  official?: boolean;
  license?: string;
  pushedAt?: string;
}

export const categories = ["Developer Tools", "Data & Databases", "Web & Browser", "Productivity", "Security & Testing", "Content", "Marketing", "Finance", "DevOps & Cloud", "AI & ML", "Design & UI", "Business"] as const;

export const toolLabels: Record<ToolId, string> = {
  copilot: "Copilot",
  cursor: "Cursor",
  "claude-code": "Claude Code",
  codex: "Codex",
  windsurf: "Windsurf",
};

export const typeLabels: Record<ListingType, string> = {
  mcp: "MCP server",
  skill: "Agent skill",
  plugin: "Claude Code plugin",
};

/** Owner avatar for a listing; derived from the GitHub URL when not stored. */
export function listingIconUrl(listing: Listing): string {
  if (listing.iconUrl) return listing.iconUrl;
  const owner = listing.githubUrl.match(/github\.com\/([^/]+)/)?.[1] ?? listing.author;
  return `https://github.com/${owner}.png?size=128`;
}

/** Ordered real-logo candidates; letter tile only if every source fails. */
export function listingIconUrls(listing: Listing): string[] {
  const urls: string[] = [];
  const add = (u?: string) => { if (u && !urls.includes(u)) urls.push(u); };
  add(listing.iconUrl);
  const m = listing.githubUrl.match(/github\.com\/([^/]+)\/([^/#?]+)/);
  if (m) {
    add(`https://github.com/${m[1]}.png?size=128`);
    add(`https://avatars.githubusercontent.com/${m[1]}?size=128`);
  }
  if (listing.author && /^[A-Za-z0-9-]+$/.test(listing.author)) add(`https://github.com/${listing.author}.png?size=128`);
  const repo = listing.install?.repoUrl?.match(/github\.com\/([^/]+)/)?.[1];
  if (repo) add(`https://github.com/${repo}.png?size=128`);
  return urls;
}
