import importedData from "./imported.json";

export type ListingType = "mcp" | "skill";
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
}

const allTools: ToolId[] = ["copilot", "cursor", "claude-code", "codex", "windsurf"];
const node = (npmPackage: string) => `npx -y ${npmPackage}`;

export const listings: Listing[] = [
  { id: "mcp-github", slug: "github", name: "GitHub", description: "Search repositories, inspect code, manage issues and pull requests with the GitHub API.", type: "mcp", category: "Developer Tools", tags: ["git", "issues", "pull requests"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["Search code", "Create issue", "Read pull request"], requiredEnvVars: ["GITHUB_PERSONAL_ACCESS_TOKEN"], permissions: ["network"], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-github", command: node("@modelcontextprotocol/server-github"), repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 96, lastTested: "2025-02-14", verified: true },
  { id: "mcp-brave", slug: "brave-search", name: "Brave Search", description: "Run web and local search through the Brave Search API.", type: "mcp", category: "Web & Browser", tags: ["search", "web", "research"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["Web search", "Local search"], requiredEnvVars: ["BRAVE_API_KEY"], permissions: ["network"], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-brave-search", command: node("@modelcontextprotocol/server-brave-search"), repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 94, lastTested: "2025-02-14", verified: true },
  { id: "mcp-postgres", slug: "postgres", name: "PostgreSQL", description: "Read-only access to PostgreSQL schemas and queries for safe database exploration.", type: "mcp", category: "Data & Databases", tags: ["sql", "database", "postgres"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["List tables", "Describe schema", "Run query"], requiredEnvVars: ["POSTGRES_CONNECTION_STRING"], permissions: ["database"], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-postgres", command: node("@modelcontextprotocol/server-postgres"), repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 91, lastTested: "2025-02-12", verified: true },
  { id: "mcp-filesystem", slug: "filesystem", name: "Filesystem", description: "Read and edit files within explicitly configured directories.", type: "mcp", category: "Developer Tools", tags: ["files", "workspace", "local"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["Read file", "Write file", "List directory"], requiredEnvVars: [], permissions: ["filesystem"], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-filesystem", command: "npx -y @modelcontextprotocol/server-filesystem /path/to/allowed/directory", repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 89, lastTested: "2025-02-14", verified: true },
  { id: "mcp-playwright", slug: "playwright", name: "Playwright", description: "Automate browser navigation, page interaction, and screenshots using Playwright.", type: "mcp", category: "Web & Browser", tags: ["browser", "automation", "testing"], githubUrl: "https://github.com/microsoft/playwright-mcp", author: "microsoft", stars: 9200, toolsExposed: ["Navigate", "Click", "Take screenshot"], requiredEnvVars: [], permissions: ["browser", "network"], compatibleTools: allTools, install: { npmPackage: "@playwright/mcp", command: node("@playwright/mcp@latest"), repoUrl: "https://github.com/microsoft/playwright-mcp" }, trustScore: 93, lastTested: "2025-02-15", verified: true },
  { id: "mcp-slack", slug: "slack", name: "Slack", description: "Search conversations and interact with Slack workspaces via the official API.", type: "mcp", category: "Productivity", tags: ["messaging", "teams", "search"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["Search messages", "List channels", "Send message"], requiredEnvVars: ["SLACK_BOT_TOKEN", "SLACK_TEAM_ID"], permissions: ["network"], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-slack", command: node("@modelcontextprotocol/server-slack"), repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 88, lastTested: "2025-02-10", verified: true },
  { id: "mcp-notion", slug: "notion", name: "Notion", description: "Search and manage Notion pages and databases with the Notion API.", type: "mcp", category: "Productivity", tags: ["notes", "docs", "workspace"], githubUrl: "https://github.com/makenotion/notion-mcp-server", author: "makenotion", stars: 3800, toolsExposed: ["Search pages", "Create page", "Update page"], requiredEnvVars: ["NOTION_API_KEY"], permissions: ["network"], compatibleTools: allTools, install: { npmPackage: "@notionhq/notion-mcp-server", command: node("@notionhq/notion-mcp-server"), repoUrl: "https://github.com/makenotion/notion-mcp-server" }, trustScore: 92, lastTested: "2025-02-13", verified: true },
  { id: "mcp-memory", slug: "memory", name: "Memory", description: "Store and retrieve a persistent knowledge graph across agent conversations.", type: "mcp", category: "Developer Tools", tags: ["knowledge graph", "memory", "context"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["Create entity", "Search nodes", "Open node"], requiredEnvVars: [], permissions: ["filesystem"], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-memory", command: node("@modelcontextprotocol/server-memory"), repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 87, lastTested: "2025-02-12", verified: true },
  { id: "mcp-fetch", slug: "fetch", name: "Fetch", description: "Retrieve web pages and convert their content into readable markdown.", type: "mcp", category: "Web & Browser", tags: ["http", "web", "research"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["Fetch URL"], requiredEnvVars: [], permissions: ["network"], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-fetch", command: node("@modelcontextprotocol/server-fetch"), repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 90, lastTested: "2025-02-14", verified: true },
  { id: "mcp-sequential-thinking", slug: "sequential-thinking", name: "Sequential Thinking", description: "Help agents break complex problems into explicit, revisable reasoning steps.", type: "mcp", category: "Developer Tools", tags: ["reasoning", "planning", "analysis"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["Record thought", "Revise thought"], requiredEnvVars: [], permissions: [], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-sequential-thinking", command: node("@modelcontextprotocol/server-sequential-thinking"), repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 84, lastTested: "2025-02-12", verified: true },
  { id: "mcp-google-drive", slug: "google-drive", name: "Google Drive", description: "Search files and read documents from Google Drive.", type: "mcp", category: "Productivity", tags: ["google", "files", "documents"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["Search files", "Read document"], requiredEnvVars: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"], permissions: ["network"], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-gdrive", command: node("@modelcontextprotocol/server-gdrive"), repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 83, lastTested: "2025-02-09", verified: false },
  { id: "mcp-sqlite", slug: "sqlite", name: "SQLite", description: "Query and inspect a local SQLite database using a configurable database path.", type: "mcp", category: "Data & Databases", tags: ["sql", "database", "local"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["List tables", "Read query", "Write query"], requiredEnvVars: [], permissions: ["database", "filesystem"], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-sqlite", command: node("@modelcontextprotocol/server-sqlite"), repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 82, lastTested: "2025-02-10", verified: false },
  { id: "mcp-google-maps", slug: "google-maps", name: "Google Maps", description: "Find places, calculate routes, and look up geospatial information.", type: "mcp", category: "Data & Databases", tags: ["maps", "location", "search"], githubUrl: "https://github.com/modelcontextprotocol/servers", author: "modelcontextprotocol", stars: 68000, toolsExposed: ["Search places", "Get directions"], requiredEnvVars: ["GOOGLE_MAPS_API_KEY"], permissions: ["network"], compatibleTools: allTools, install: { npmPackage: "@modelcontextprotocol/server-google-maps", command: node("@modelcontextprotocol/server-google-maps"), repoUrl: "https://github.com/modelcontextprotocol/servers" }, trustScore: 80, lastTested: "2025-02-08", verified: false },
  { id: "skill-pr-review", slug: "pr-review", name: "PR Review", description: "Review code changes for correctness, maintainability, and edge cases before merge.", type: "skill", category: "Developer Tools", tags: ["code review", "git", "quality"], githubUrl: "https://github.com/obra/superpowers/tree/main/skills/requesting-code-review", author: "obra", stars: 330544, toolsExposed: ["Review diff", "Summarize findings"], requiredEnvVars: [], permissions: ["filesystem"], compatibleTools: allTools, install: { repoUrl: "https://github.com/obra/superpowers" }, trustScore: 95, lastTested: "2025-02-14", verified: true },
  { id: "skill-pdf", slug: "pdf-processing", name: "PDF Processing", description: "Extract, inspect, and transform PDF documents with documented local scripts.", type: "skill", category: "Content", tags: ["pdf", "documents", "extraction"], githubUrl: "https://github.com/anthropics/skills/tree/main/skills/pdf", author: "anthropics", stars: 202694, toolsExposed: ["Read PDF", "Extract text"], requiredEnvVars: [], permissions: ["filesystem"], compatibleTools: allTools, install: { repoUrl: "https://github.com/anthropics/skills" }, trustScore: 91, lastTested: "2025-02-13", verified: true },
  { id: "skill-test-generator", slug: "test-generator", name: "Test Generator", description: "Create focused tests for new behavior and important edge cases using a test-first workflow.", type: "skill", category: "Security & Testing", tags: ["testing", "vitest", "quality"], githubUrl: "https://github.com/obra/superpowers/tree/main/skills/test-driven-development", author: "obra", stars: 330544, toolsExposed: ["Inspect source", "Write tests"], requiredEnvVars: [], permissions: ["filesystem", "shell"], compatibleTools: allTools, install: { repoUrl: "https://github.com/obra/superpowers" }, trustScore: 89, lastTested: "2025-02-13", verified: true },
  { id: "skill-creator", slug: "skill-creator", name: "Skill Creator", description: "Create and validate agent skills with clear metadata, instructions, and examples.", type: "skill", category: "Developer Tools", tags: ["skills", "authoring", "agents"], githubUrl: "https://github.com/anthropics/skills/tree/main/skills/skill-creator", author: "anthropics", stars: 202694, toolsExposed: ["Create skill", "Validate frontmatter"], requiredEnvVars: [], permissions: ["filesystem"], compatibleTools: allTools, install: { repoUrl: "https://github.com/anthropics/skills" }, trustScore: 93, lastTested: "2025-02-14", verified: true },
  { id: "skill-frontend-design", slug: "frontend-design", name: "Frontend Design", description: "Build polished, production-ready web interfaces with deliberate visual direction.", type: "skill", category: "Developer Tools", tags: ["frontend", "design", "ui"], githubUrl: "https://github.com/anthropics/skills/tree/main/skills/frontend-design", author: "anthropics", stars: 202694, toolsExposed: ["Implement UI", "Review accessibility"], requiredEnvVars: [], permissions: ["filesystem"], compatibleTools: allTools, install: { repoUrl: "https://github.com/anthropics/skills" }, trustScore: 88, lastTested: "2025-02-13", verified: true },
  { id: "skill-doc-writer", slug: "doc-writer", name: "Doc Writer", description: "Collaborate on clear technical documentation matched to the project and its readers.", type: "skill", category: "Content", tags: ["documentation", "writing", "developer experience"], githubUrl: "https://github.com/anthropics/skills/tree/main/skills/doc-coauthoring", author: "anthropics", stars: 202694, toolsExposed: ["Inspect project", "Draft documentation"], requiredEnvVars: [], permissions: ["filesystem"], compatibleTools: allTools, install: { repoUrl: "https://github.com/anthropics/skills" }, trustScore: 90, lastTested: "2025-02-12", verified: true },
  { id: "skill-security-review", slug: "verification-before-completion", name: "Verification Before Completion", description: "Verify claims and test results before reporting work as finished.", type: "skill", category: "Security & Testing", tags: ["verification", "testing", "quality"], githubUrl: "https://github.com/obra/superpowers/tree/main/skills/verification-before-completion", author: "obra", stars: 330544, toolsExposed: ["Run checks", "Verify results"], requiredEnvVars: [], permissions: ["filesystem", "shell"], compatibleTools: allTools, install: { repoUrl: "https://github.com/obra/superpowers" }, trustScore: 92, lastTested: "2025-02-13", verified: true },
  { id: "skill-seo-audit", slug: "seo-audit", name: "SEO Audit", description: "Audit page structure, metadata, performance basics, and search discoverability.", type: "skill", category: "Marketing", tags: ["seo", "content", "web"], githubUrl: "https://github.com/coreyhaines31/marketingskills/tree/main/skills/seo-audit", author: "coreyhaines31", stars: 63573, toolsExposed: ["Inspect pages", "Report opportunities"], requiredEnvVars: [], permissions: ["filesystem", "network"], compatibleTools: allTools, install: { repoUrl: "https://github.com/coreyhaines31/marketingskills" }, trustScore: 79, lastTested: "2025-02-07", verified: true },
  { id: "skill-finance-model", slug: "finance-model", name: "Spreadsheet Analysis", description: "Read, inspect, and work with spreadsheets while preserving formulas and structure.", type: "skill", category: "Finance", tags: ["finance", "spreadsheets", "review"], githubUrl: "https://github.com/anthropics/skills/tree/main/skills/xlsx", author: "anthropics", stars: 202694, toolsExposed: ["Inspect workbook", "Check formulas"], requiredEnvVars: [], permissions: ["filesystem"], compatibleTools: allTools, install: { repoUrl: "https://github.com/anthropics/skills" }, trustScore: 86, lastTested: "2025-01-30", verified: true },
  { id: "skill-release-notes", slug: "internal-comms", name: "Internal Communications", description: "Draft clear internal updates and announcements for different audiences.", type: "skill", category: "Content", tags: ["writing", "announcements", "product"], githubUrl: "https://github.com/anthropics/skills/tree/main/skills/internal-comms", author: "anthropics", stars: 202694, toolsExposed: ["Draft internal updates", "Adapt audience"], requiredEnvVars: [], permissions: ["filesystem"], compatibleTools: allTools, install: { repoUrl: "https://github.com/anthropics/skills" }, trustScore: 83, lastTested: "2025-02-05", verified: true },
  { id: "skill-social-copy", slug: "copywriting", name: "Copywriting", description: "Draft clear, channel-aware marketing copy from a supplied product brief.", type: "skill", category: "Marketing", tags: ["marketing", "social", "writing"], githubUrl: "https://github.com/coreyhaines31/marketingskills/tree/main/skills/copywriting", author: "coreyhaines31", stars: 63573, toolsExposed: ["Draft copy", "Adapt voice"], requiredEnvVars: [], permissions: [], compatibleTools: allTools, install: { repoUrl: "https://github.com/coreyhaines31/marketingskills" }, trustScore: 82, lastTested: "2025-02-03", verified: true },
  { id: "mcp-agentstack", slug: "agentstack", name: "AgentStack", description: "Search the AgentStack MCP and Agent Skill catalog, inspect install configs, build cross-tool stacks, convert skills, and run security checks.", type: "mcp", category: "Developer Tools", tags: ["catalog", "security", "skills", "mcp"], githubUrl: "https://github.com/nithincodesx/AgentStack", author: "AgentStack", stars: 0, toolsExposed: ["search_listings", "get_listing", "get_install_config", "check_skill_security", "check_repo_skill", "build_stack", "convert_skill"], requiredEnvVars: [], permissions: ["network"], compatibleTools: allTools, install: { npmPackage: "@agentstack/mcp-server", command: "npx -y @agentstack/mcp-server", repoUrl: "https://github.com/nithincodesx/AgentStack" }, trustScore: 92, lastTested: "2026-11-30", verified: true },
];

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isListing(value: unknown): value is Listing {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  const install = candidate.install;
  const installRecord = typeof install === "object" && install !== null ? install as Record<string, unknown> : null;
  return typeof candidate.id === "string"
    && typeof candidate.slug === "string"
    && typeof candidate.name === "string"
    && typeof candidate.description === "string"
    && (candidate.type === "mcp" || candidate.type === "skill")
    && typeof candidate.category === "string"
    && isStringArray(candidate.tags)
    && typeof candidate.githubUrl === "string"
    && typeof candidate.author === "string"
    && typeof candidate.stars === "number"
    && isStringArray(candidate.toolsExposed)
    && isStringArray(candidate.requiredEnvVars)
    && Array.isArray(candidate.permissions)
    && candidate.permissions.every((permission) => ["filesystem", "shell", "network", "browser", "database"].includes(String(permission)))
    && Array.isArray(candidate.compatibleTools)
    && candidate.compatibleTools.every((tool) => ["copilot", "cursor", "claude-code", "codex", "windsurf"].includes(String(tool)))
    && installRecord !== null
    && typeof installRecord.repoUrl === "string"
    && (installRecord.command === undefined || typeof installRecord.command === "string")
    && (installRecord.npmPackage === undefined || typeof installRecord.npmPackage === "string")
    && typeof candidate.trustScore === "number"
    && typeof candidate.lastTested === "string"
    && typeof candidate.verified === "boolean";
}

export const importedListings: Listing[] = (importedData as unknown[]).filter(isListing);
export const allListings: Listing[] = [...listings, ...importedListings];

export const categories = ["Developer Tools", "Data & Databases", "Web & Browser", "Productivity", "Security & Testing", "Content", "Marketing", "Finance"] as const;
export const toolLabels: Record<ToolId, string> = {
  copilot: "Copilot",
  cursor: "Cursor",
  "claude-code": "Claude Code",
  codex: "Codex",
  windsurf: "Windsurf",
};
export const getListing = (slug: string) => allListings.find((listing) => listing.slug === slug);
