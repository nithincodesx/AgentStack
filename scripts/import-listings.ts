import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { listings, type Listing, type Permission, type ToolId } from "../data/listings";
import { analyzeSkill } from "../lib/checker/analyze";

const ROOT = process.cwd();
const CACHE_FILE = path.join(ROOT, ".cache", "listings-import.json");
const OUTPUT_FILE = path.join(ROOT, "data", "imported.json");
const CACHE_TTL = 24 * 60 * 60 * 1000;
const MAX_FILE_BYTES = 250_000;
const TOOLS: ToolId[] = ["copilot", "cursor", "claude-code", "codex", "windsurf"];
const CATEGORIES = ["Developer Tools", "Data & Databases", "Web & Browser", "Productivity", "Security & Testing", "Content", "Marketing", "Finance"];

interface CachedResponse {
  savedAt: number;
  data: unknown;
}

interface CachedText {
  savedAt: number;
  status: number;
  body: string;
}

interface ImportCache {
  json: Record<string, CachedResponse>;
  text: Record<string, CachedText>;
  imported?: Listing[];
}

interface Candidate {
  githubUrl: string;
  owner: string;
  repo: string;
  name: string;
  description: string;
  stars: number;
  topics: string[];
  type: "mcp" | "skill";
  defaultBranch: string;
  npmPackage?: string;
  toolsExposed?: string[];
  requiredEnvVars?: string[];
}

interface ImportResult {
  listing: Listing;
  content: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function loadCache(): Promise<ImportCache> {
  try {
    const parsed: unknown = JSON.parse(await readFile(CACHE_FILE, "utf8"));
    if (!isRecord(parsed)) return { json: {}, text: {} };
    return {
      json: isRecord(parsed.json) ? parsed.json as Record<string, CachedResponse> : {},
      text: isRecord(parsed.text) ? parsed.text as Record<string, CachedText> : {},
      ...(Array.isArray(parsed.imported) ? { imported: parsed.imported as Listing[] } : {}),
    };
  } catch {
    return { json: {}, text: {} };
  }
}

async function saveCache(cache: ImportCache): Promise<void> {
  await mkdir(path.dirname(CACHE_FILE), { recursive: true });
  await writeFile(CACHE_FILE, `${JSON.stringify(cache, null, 2)}\n`, "utf8");
}

function isFresh(savedAt: number): boolean {
  return Date.now() - savedAt < CACHE_TTL;
}

async function cachedJson(cache: ImportCache, url: string): Promise<unknown> {
  const cached = cache.json[url];
  if (cached && isFresh(cached.savedAt)) return cached.data;
  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "AgentStack-Listing-Importer",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      const message = `HTTP ${response.status} for ${url}`;
      if (cached) {
        console.warn(`${message}; using stale cached response.`);
        return cached.data;
      }
      throw new Error(message);
    }
    const data: unknown = await response.json();
    cache.json[url] = { savedAt: Date.now(), data };
    return data;
  } catch (error) {
    if (cached) {
      console.warn(`Could not refresh ${url}; using stale cached response.`);
      return cached.data;
    }
    throw error;
  }
}

async function cachedText(cache: ImportCache, url: string): Promise<string | null> {
  const cached = cache.text[url];
  if (cached && isFresh(cached.savedAt)) {
    return cached.status === 200 && Buffer.byteLength(cached.body, "utf8") <= MAX_FILE_BYTES ? cached.body : null;
  }
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "AgentStack-Listing-Importer" },
      signal: AbortSignal.timeout(12_000),
    });
    const body = response.ok ? await response.text() : "";
    cache.text[url] = { savedAt: Date.now(), status: response.status, body };
    return response.ok && Buffer.byteLength(body, "utf8") <= MAX_FILE_BYTES ? body : null;
  } catch (error) {
    if (cached) {
      console.warn(`Could not refresh source text ${url}; using stale cached response.`);
      return cached.status === 200 ? cached.body : null;
    }
    throw error;
  }
}

function normalizedGithubUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.hostname.toLowerCase() !== "github.com") return null;
    const [owner, repository] = url.pathname.split("/").filter(Boolean);
    const repo = repository?.replace(/\.git$/i, "");
    if (!owner || !repo || !/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) return null;
    return `https://github.com/${owner}/${repo}`;
  } catch {
    return null;
  }
}

function findGithubUrl(value: unknown): string | null {
  if (typeof value === "string") return normalizedGithubUrl(value);
  if (Array.isArray(value)) {
    for (const item of value) {
      const match = findGithubUrl(item);
      if (match) return match;
    }
    return null;
  }
  if (!isRecord(value)) return null;
  const preferredKeys = ["url", "repository", "repositoryUrl", "source", "sourceUrl", "sourceCodeUrl"];
  for (const key of preferredKeys) {
    const match = findGithubUrl(value[key]);
    if (match) return match;
  }
  for (const child of Object.values(value)) {
    const match = findGithubUrl(child);
    if (match) return match;
  }
  return null;
}

function npmPackageFrom(value: unknown): string | undefined {
  if (!Array.isArray(value)) return undefined;
  for (const item of value) {
    if (!isRecord(item)) continue;
    const identifier = item.identifier;
    if (item.registryType === "npm" && typeof identifier === "string" && /^[a-z0-9@][a-z0-9._/-]*$/i.test(identifier)) return identifier;
  }
  return undefined;
}

function environmentVariablesFrom(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => isRecord(item) && typeof item.name === "string" ? [item.name] : []);
}

function registryCandidates(data: unknown): Candidate[] {
  if (!isRecord(data) || !Array.isArray(data.servers)) return [];
  const candidates: Candidate[] = [];
  for (const item of data.servers) {
    if (!isRecord(item) || !isRecord(item.server)) continue;
    const server = item.server;
    const githubUrl = findGithubUrl(server.repository) ?? findGithubUrl(server);
    if (!githubUrl) continue;
    const [, owner, repo] = githubUrl.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)$/i) ?? [];
    if (!owner || !repo) continue;
    const packages = Array.isArray(server.packages) ? server.packages : [];
    const packageRecord = packages.find(isRecord);
    const tools = Array.isArray(server.tools) ? server.tools.flatMap((tool) => isRecord(tool) && typeof tool.name === "string" ? [tool.name] : []) : [];
    candidates.push({
      githubUrl,
      owner,
      repo,
      name: typeof server.title === "string" ? server.title : typeof server.name === "string" ? server.name : repo,
      description: typeof server.description === "string" ? server.description : `MCP server ${String(server.name ?? repo)}.`,
      stars: 0,
      topics: ["mcp", "model-context-protocol"],
      type: "mcp",
      defaultBranch: "main",
      npmPackage: npmPackageFrom(packages),
      toolsExposed: tools,
      requiredEnvVars: packageRecord ? environmentVariablesFrom(packageRecord.environmentVariables) : [],
    });
  }
  return candidates;
}

function githubCandidates(data: unknown, type: Candidate["type"]): Candidate[] {
  if (!isRecord(data) || !Array.isArray(data.items)) return [];
  const candidates: Candidate[] = [];
  for (const item of data.items) {
    if (!isRecord(item)) continue;
    const githubUrl = normalizedGithubUrl(item.html_url);
    const fullName = typeof item.full_name === "string" ? item.full_name : "";
    const [owner, repo] = fullName.split("/");
    if (!githubUrl || !owner || !repo) continue;
    candidates.push({
      githubUrl,
      owner,
      repo,
      name: typeof item.name === "string" ? item.name : repo,
      description: typeof item.description === "string" && item.description.trim() ? item.description.trim() : `${repo} open-source ${type === "mcp" ? "MCP server" : "agent skill"}.`,
      stars: typeof item.stargazers_count === "number" ? item.stargazers_count : 0,
      topics: Array.isArray(item.topics) ? item.topics.filter((topic): topic is string => typeof topic === "string") : [],
      type,
      defaultBranch: typeof item.default_branch === "string" ? item.default_branch : "main",
    });
  }
  return candidates;
}

function inferCategory(candidate: Candidate, content: string): string {
  const text = `${candidate.name} ${candidate.description} ${candidate.topics.join(" ")} ${content.slice(0, 20_000)}`.toLowerCase();
  const matches: Array<[RegExp, string]> = [
    [/\b(postgres|postgresql|sqlite|mysql|database|sql|redis|supabase|mongodb)\b/, "Data & Databases"],
    [/\b(browser|playwright|puppeteer|fetch|search|web|chrome|crawl)\b/, "Web & Browser"],
    [/\b(slack|notion|calendar|drive|linear|asana|discord|email)\b/, "Productivity"],
    [/\b(security|vulnerability|pentest|test|testing|qa|audit|scan)\b/, "Security & Testing"],
    [/\b(marketing|seo|campaign|social media|analytics)\b/, "Marketing"],
    [/\b(finance|accounting|invoice|payment|trading|stock|crypto)\b/, "Finance"],
    [/\b(pdf|document|content|writing|markdown|copywriting)\b/, "Content"],
  ];
  return matches.find(([pattern]) => pattern.test(text))?.[1] ?? "Developer Tools";
}

function inferPermissions(content: string, type: Candidate["type"]): Permission[] {
  const lower = content.toLowerCase();
  const permissions: Permission[] = [];
  if (/\b(file|filesystem|directory|folder|read|write|path|workspace)\b/.test(lower)) permissions.push("filesystem");
  if (/\b(shell|terminal|command|execute|install|script)\b/.test(lower)) permissions.push("shell");
  if (/\b(network|http|https|url|api|fetch|request|remote)\b/.test(lower) || type === "mcp") permissions.push("network");
  if (/\b(browser|webpage|website|navigate|click|playwright)\b/.test(lower)) permissions.push("browser");
  if (/\b(database|sql|query|table|postgres|sqlite|mysql)\b/.test(lower)) permissions.push("database");
  return [...new Set(permissions)];
}

function inferCompatibleTools(candidate: Candidate, content: string): ToolId[] {
  if (candidate.type === "mcp") return [...TOOLS];
  const text = `${candidate.githubUrl}\n${content}`.toLowerCase();
  const signals: Record<ToolId, RegExp> = {
    copilot: /(?:\.github\/skills|copilot|vscode\/mcp\.json)/,
    cursor: /(?:\.cursor\/skills|cursor|\.cursor\/mcp\.json)/,
    "claude-code": /(?:\.claude\/skills|claude code|claude_code)/,
    codex: /(?:\.agents\/skills|codex|openai codex)/,
    windsurf: /(?:\.windsurf\/skills|windsurf)/,
  };
  const explicit = TOOLS.filter((tool) => signals[tool].test(text));
  return explicit.length ? explicit : [...TOOLS];
}

function inferEnvironmentVariables(content: string): string[] {
  const matches = content.match(/\b[A-Z][A-Z0-9_]{2,}\b/g) ?? [];
  const ignored = new Set(["README", "MCP", "API", "HTTP", "HTTPS", "JSON", "YAML", "SKILL", "URL", "CLI", "NPM", "SDK", "MIT"]);
  return [...new Set(matches.filter((name) => /(?:KEY|TOKEN|SECRET|PASSWORD|CLIENT_ID|DATABASE_URL|API_KEY)$/.test(name) && !ignored.has(name)))].slice(0, 20);
}

function npmPackageFromReadme(content: string): string | undefined {
  const match = content.match(/\bnpx\s+(?:--yes|-y)\s+(@[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+|[A-Za-z0-9_.-]+)|\bnpx\s+(@[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+|[A-Za-z0-9_.-]+)/i);
  return match?.[1] ?? match?.[2];
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 58) || "listing";
}

function uniqueTags(candidate: Candidate, category: string): string[] {
  const extra = candidate.type === "mcp" ? ["mcp"] : ["agent-skill", "skill"];
  return [...new Set([...candidate.topics, category.toLowerCase(), ...extra].map((tag) => tag.trim().toLowerCase()).filter(Boolean))].slice(0, 8);
}

async function fetchSourceContent(cache: ImportCache, candidate: Candidate): Promise<string | null> {
  const base = `https://raw.githubusercontent.com/${encodeURIComponent(candidate.owner)}/${encodeURIComponent(candidate.repo)}/${encodeURIComponent(candidate.defaultBranch)}`;
  const candidates = candidate.type === "skill"
    ? [`${base}/SKILL.md`, `${base}/README.md`]
    : [`${base}/README.md`];
  for (const url of candidates) {
    const content = await cachedText(cache, url);
    if (content?.trim()) return content;
  }
  return null;
}

async function mapConcurrent<T, R>(items: T[], concurrency: number, mapper: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const index = nextIndex++;
      if (index >= items.length) return;
      results[index] = await mapper(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

function buildListing(candidate: Candidate, content: string, usedSlugs: Set<string>): Listing {
  const report = analyzeSkill(content);
  const category = inferCategory(candidate, content);
  const baseSlug = slugify(candidate.name);
  let slug = baseSlug;
  if (usedSlugs.has(slug)) slug = slugify(`${candidate.owner}-${candidate.repo}`);
  let suffix = 2;
  while (usedSlugs.has(slug)) slug = `${slugify(`${candidate.owner}-${candidate.repo}`)}-${suffix++}`;
  usedSlugs.add(slug);
  const npmPackage = candidate.npmPackage ?? (candidate.type === "mcp" ? npmPackageFromReadme(content) : undefined);
  const requiredEnvVars = [...new Set([...(candidate.requiredEnvVars ?? []), ...inferEnvironmentVariables(content)])];
  const toolsExposed = candidate.toolsExposed?.length ? candidate.toolsExposed.slice(0, 12) : [candidate.type === "mcp" ? "MCP server tools" : "Apply skill instructions"];
  return {
    id: `imported-${candidate.type}-${slug}`,
    slug,
    name: candidate.name,
    description: candidate.description.slice(0, 500),
    type: candidate.type,
    category,
    tags: uniqueTags(candidate, category),
    githubUrl: candidate.githubUrl,
    author: candidate.owner,
    stars: candidate.stars,
    toolsExposed,
    requiredEnvVars,
    permissions: inferPermissions(content, candidate.type),
    compatibleTools: inferCompatibleTools(candidate, content),
    install: {
      ...(npmPackage ? { npmPackage, command: `npx -y ${npmPackage}` } : {}),
      repoUrl: candidate.githubUrl,
    },
    trustScore: report.score,
    lastTested: new Date().toISOString().slice(0, 10),
    verified: false,
  };
}

async function main(): Promise<void> {
  const cache = await loadCache();
  let existingImports: Listing[] = [];
  try {
    const saved: unknown = JSON.parse(await readFile(OUTPUT_FILE, "utf8"));
    if (Array.isArray(saved)) existingImports = saved as Listing[];
  } catch {
    existingImports = [];
  }
  const warnings: string[] = [];
  const candidates: Candidate[] = [];
  let cursor = "";
  for (let page = 0; page < 5; page++) {
    const query = new URLSearchParams({ limit: "100", version: "latest" });
    if (cursor) query.set("cursor", cursor);
    const url = `https://registry.modelcontextprotocol.io/v0/servers?${query.toString()}`;
    try {
      const data = await cachedJson(cache, url);
      candidates.push(...registryCandidates(data));
      if (!isRecord(data) || !isRecord(data.metadata) || typeof data.metadata.nextCursor !== "string" || !data.metadata.nextCursor) break;
      cursor = data.metadata.nextCursor;
    } catch (error) {
      warnings.push(`MCP registry could not be refreshed: ${error instanceof Error ? error.message : String(error)}`);
      break;
    }
  }

  const searches: Array<{ query: string; type: Candidate["type"] }> = [
    { query: "topic:mcp-server", type: "mcp" },
    { query: "topic:agent-skill", type: "skill" },
    { query: "topic:agentskills", type: "skill" },
  ];
  for (const search of searches) {
    const url = `https://api.github.com/search/repositories?${new URLSearchParams({ q: search.query, sort: "stars", order: "desc", per_page: "100" }).toString()}`;
    try {
      candidates.push(...githubCandidates(await cachedJson(cache, url), search.type));
    } catch (error) {
      warnings.push(`GitHub ${search.query} search could not be refreshed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const curatedRepos = new Set(listings.map((listing) => listing.githubUrl.replace(/\/tree\/.*$/, "").replace(/\/blob\/.*$/, "").toLowerCase()));
  const uniqueCandidates = new Map<string, Candidate>();
  for (const candidate of candidates) {
    const normalized = candidate.githubUrl.toLowerCase();
    if (!curatedRepos.has(normalized) && !uniqueCandidates.has(normalized)) uniqueCandidates.set(normalized, candidate);
  }
  const orderedCandidates = [...uniqueCandidates.values()].sort((a, b) => b.stars - a.stars);
  const usedSlugs = new Set(listings.map((listing) => listing.slug));
  const imports = await mapConcurrent(orderedCandidates, 10, async (candidate): Promise<ImportResult | null> => {
    try {
      const content = await fetchSourceContent(cache, candidate);
      if (!content) return null;
      const listing = buildListing(candidate, content, usedSlugs);
      return { listing, content };
    } catch (error) {
      warnings.push(`Could not analyze ${candidate.githubUrl}: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  });
  let imported = imports.filter((item): item is ImportResult => item !== null).map((item) => item.listing);

  const previousImports = cache.imported?.length ? cache.imported : existingImports;
  if (imported.length < 150 && previousImports.length) {
    const byUrl = new Map(imported.map((listing) => [listing.githubUrl.toLowerCase(), listing]));
    for (const listing of previousImports) if (!byUrl.has(listing.githubUrl.toLowerCase())) byUrl.set(listing.githubUrl.toLowerCase(), listing);
    imported = [...byUrl.values()];
    warnings.push("The fresh source set had fewer than 150 entries; previous successful imports were retained.");
  }
  if (!imported.length && !previousImports.length) {
    warnings.push("No importable source records were available; the site will continue to show its 24 curated listings.");
  }

  const deduplicated = [...new Map(imported.map((listing) => [listing.githubUrl.toLowerCase(), listing])).values()];
  await writeFile(OUTPUT_FILE, `${JSON.stringify(deduplicated, null, 2)}\n`, "utf8");
  cache.imported = deduplicated;
  await saveCache(cache);
  console.log(`Wrote ${deduplicated.length} unique imported listings to data/imported.json.`);
  console.log(`Catalog total: ${listings.length + deduplicated.length} (${listings.length} curated + ${deduplicated.length} imported).`);
  for (const warning of warnings) console.warn(`Warning: ${warning}`);
  if (deduplicated.length < 150) {
    console.warn("The importer did not reach 150 imported listings. Run it again after source APIs recover; the curated catalog remains available.");
  }
}

void main().catch((error: unknown) => {
  console.error(`Listing import failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
