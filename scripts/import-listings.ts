/**
 * AgentStack catalog importer — re-runnable refresh.
 *
 * Sources (public APIs only):
 *  1. GitHub Search API — MCP servers, Agent Skills and Claude Code plugins
 *     with 100+ stars, split by star ranges to beat the 1,000-result cap.
 *     Set GITHUB_TOKEN to raise the search rate limit (30/min vs 10/min);
 *     requests are paced either way and raw responses are cached in
 *     .cache-import/ (gitignored), so re-runs only fetch what is missing.
 *  2. Official MCP Registry (registry.modelcontextprotocol.io) — official
 *     servers regardless of stars, marked `official: true`.
 *
 * Quality filter: stars >= 100 OR official-registry; not archived, not a
 * fork, has a description, pushed within ~18 months (official exempt).
 * The official registry holds 60k+ servers (tens of thousands of unique
 * repos, much of it unmaintained), so registry-only entries additionally
 * need a published npm package — installable with a known command — to be
 * listed. Official entries that also clear 100+ stars are always in.
 * Deduped by repo full_name against the curated listings and within the set.
 * Existing imported entries are preserved (slugs stay stable) and enriched.
 *
 * Trust score for imported listings (transparent formula, max 97):
 *   stars        40 * log10(1 + stars) / log10(1 + 100000), capped at 40
 *   recency      20 / 16 / 12 / 8 / 4 for pushed <= 90d / 180d / 365d / 540d / older (unknown: 6)
 *   license      10 if an SPDX license is detected
 *   official     15 if listed in the official MCP Registry
 *   completeness up to 15 (description length + topic count)
 * `verified` is true ONLY for curated listings and official-registry ones.
 * It is an index-quality signal, not a safety certification.
 *
 * Install commands are only emitted when a package name is known from the
 * registry — package names are never invented.
 */
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { listings, categories, type Listing, type ListingType, type Permission, type ToolId } from "../data/listings";

const ROOT = process.cwd();
const CACHE_DIR = path.join(ROOT, ".cache-import");
const DATA_DIR = path.join(ROOT, "data");
// Catalog is stored as ≤1.5MB chunk files data/imported-1.json … imported-N.json
// (push size limits); data/listings.ts imports and merges them in order.
const CHUNK_LIMIT_BYTES = 1_500_000;
const chunkFile = (index: number) => path.join(DATA_DIR, `imported-${index}.json`);

async function readExistingImported(): Promise<Listing[]> {
  const merged: Listing[] = [];
  for (let index = 1; existsSync(chunkFile(index)); index++) {
    const parsed: unknown = JSON.parse(await readFile(chunkFile(index), "utf8"));
    if (Array.isArray(parsed)) merged.push(...(parsed as Listing[]));
  }
  return merged;
}

async function writeImportedChunks(slim: unknown[]): Promise<number> {
  const chunks: unknown[][] = [];
  let current: unknown[] = [];
  let size = 2; // "[]"
  for (const item of slim) {
    const itemSize = Buffer.byteLength(JSON.stringify(item), "utf8") + 1; // + comma
    if (current.length && size + itemSize + 1 > CHUNK_LIMIT_BYTES) { // + newline
      chunks.push(current);
      current = [];
      size = 2;
    }
    current.push(item);
    size += itemSize;
  }
  if (current.length) chunks.push(current);
  for (const [index, chunk] of chunks.entries()) {
    await writeFile(chunkFile(index + 1), `${JSON.stringify(chunk)}\n`, "utf8");
  }
  // Remove stale chunks from a previous, larger catalog.
  for (const name of await readdir(DATA_DIR)) {
    const match = name.match(/^imported-(\d+)\.json$/);
    if (match && Number(match[1]) > chunks.length) await unlink(path.join(DATA_DIR, name));
  }
  return chunks.length;
}
const IMPORT_DATE = new Date().toISOString().slice(0, 10);
const RECENT_CUTOFF = Date.now() - 18 * 30.44 * 24 * 3600 * 1000;
const ALL_TOOLS: ToolId[] = ["copilot", "cursor", "claude-code", "codex", "windsurf"];

const BASES: Array<{ type: ListingType; base: string }> = [
  { type: "mcp", base: "topic:mcp-server" },
  { type: "mcp", base: "topic:model-context-protocol" },
  { type: "mcp", base: "topic:mcp" },
  { type: "mcp", base: '"mcp server" in:name,description' },
  { type: "skill", base: "topic:agent-skills" },
  { type: "skill", base: "topic:agent-skill" },
  { type: "skill", base: "topic:claude-skills" },
  { type: "skill", base: "topic:claude-code-skills" },
  { type: "skill", base: "topic:claude-code-skill" },
  { type: "skill", base: "topic:agentskills" },
  { type: "skill", base: '"SKILL.md" in:description' },
  { type: "plugin", base: "topic:claude-code-plugin" },
  { type: "plugin", base: "topic:claude-code-plugins" },
  { type: "plugin", base: "topic:claude-plugin" },
  { type: "plugin", base: "topic:claude-plugins" },
  { type: "plugin", base: "topic:claude-code-marketplace" },
  { type: "plugin", base: "topic:claude-marketplace" },
];
const TYPE_PRIORITY: Record<ListingType, number> = { plugin: 3, skill: 2, mcp: 1 };

interface Repo {
  full_name: string; name: string; owner: string; description: string | null;
  html_url: string; stars: number; topics: string[]; license: string | null;
  pushed_at: string | null; archived: boolean; fork: boolean; homepage?: string | null;
  type: ListingType; official?: boolean; npmPackage?: string; registryName?: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const warnings: string[] = [];

function trimRepo(item: Record<string, unknown>): Omit<Repo, "type"> | null {
  const fullName = typeof item.full_name === "string" ? item.full_name : "";
  const [owner, name] = fullName.split("/");
  if (!owner || !name) return null;
  const license = isRecord(item.license) ? item.license : null;
  const spdx = typeof item.license === "string" ? item.license
    : license && typeof license.spdx_id === "string" && license.spdx_id !== "NOASSERTION" ? license.spdx_id : null;
  return {
    full_name: fullName, name, owner,
    description: typeof item.description === "string" ? item.description : null,
    html_url: `https://github.com/${fullName}`,
    stars: typeof item.stargazers_count === "number" ? item.stargazers_count : typeof item.stars === "number" ? item.stars : 0,
    topics: Array.isArray(item.topics) ? item.topics.filter((t): t is string => typeof t === "string") : [],
    license: spdx,
    pushed_at: typeof item.pushed_at === "string" ? item.pushed_at : null,
    archived: item.archived === true, fork: item.fork === true,
    homepage: typeof item.homepage === "string" ? item.homepage : null,
  };
}

/** One GitHub search page, from cache when present; paced + rate-limit aware. */
async function searchPage(query: string, page: number): Promise<{ total: number; items: Array<Omit<Repo, "type">> } | null> {
  const key = createHash("sha1").update(`${query}|${page}`).digest("hex");
  const cacheFile = path.join(CACHE_DIR, "gh", `${key}.json`);
  if (existsSync(cacheFile)) {
    const cached = JSON.parse(await readFile(cacheFile, "utf8")) as { total_count: number; items: Array<Record<string, unknown>> };
    return { total: cached.total_count ?? 0, items: cached.items.map((i) => ("full_name" in i && "stars" in i ? (i as unknown as Omit<Repo, "type">) : trimRepo(i))).filter((i): i is Omit<Repo, "type"> => i !== null) };
  }
  const token = process.env.GITHUB_TOKEN;
  await sleep(token ? 2100 : 6200); // stay under search rate limits
  const url = `https://api.github.com/search/repositories?${new URLSearchParams({ q: query, sort: "stars", order: "desc", per_page: "100", page: String(page) })}`;
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "AgentStack-Listing-Importer", "X-GitHub-Api-Version": "2022-11-28", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 403 || response.status === 429) {
    warnings.push(`GitHub search rate-limited on "${query}" — stopping that source, using cached data.`);
    return null;
  }
  if (!response.ok) { warnings.push(`GitHub search HTTP ${response.status} on "${query}".`); return null; }
  const data = (await response.json()) as { total_count: number; items: Array<Record<string, unknown>> };
  const items = data.items.map(trimRepo).filter((i): i is Omit<Repo, "type"> => i !== null);
  await mkdir(path.dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, JSON.stringify({ query, page, total_count: data.total_count, items }), "utf8");
  return { total: data.total_count, items };
}

async function fetchRange(type: ListingType, base: string, lo: number, hi: number | null, out: Repo[]): Promise<void> {
  const query = `${base} ${hi ? `stars:${lo}..${hi}` : `stars:>=${lo}`} archived:false fork:false`;
  const first = await searchPage(query, 1);
  if (!first) return;
  if (first.total > 1000 && (hi === null || hi - lo > 4)) {
    if (hi === null) { await fetchRange(type, base, lo, lo * 2 - 1, out); await fetchRange(type, base, lo * 2, null, out); }
    else { const mid = Math.floor((lo + hi) / 2); await fetchRange(type, base, lo, mid, out); await fetchRange(type, base, mid + 1, hi, out); }
    return;
  }
  out.push(...first.items.map((i) => ({ ...i, type })));
  const pages = Math.min(10, Math.ceil(first.total / 100));
  for (let page = 2; page <= pages; page++) {
    const result = await searchPage(query, page);
    if (!result) return;
    out.push(...result.items.map((i) => ({ ...i, type })));
  }
}

function githubUrlOf(value: unknown): string | null {
  if (typeof value === "string") {
    const m = value.match(/github\.com[/:]([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:[/?#]|$)/i);
    return m ? `https://github.com/${m[1]}/${m[2]}` : null;
  }
  if (Array.isArray(value)) { for (const v of value) { const r = githubUrlOf(v); if (r) return r; } return null; }
  if (!isRecord(value)) return null;
  for (const k of ["url", "repository", "repositoryUrl", "source", "sourceUrl"]) { const r = githubUrlOf(value[k]); if (r) return r; }
  for (const v of Object.values(value)) { const r = githubUrlOf(v); if (r) return r; }
  return null;
}

async function fetchRegistry(out: Repo[]): Promise<{ servers: number; noRepo: number }> {
  let cursor = ""; let page = 0; let servers = 0; let noRepo = 0;
  for (;;) {
    page++;
    const cacheFile = path.join(CACHE_DIR, "registry", `page-${page}.json`);
    let data: Record<string, unknown>;
    if (existsSync(cacheFile)) {
      data = JSON.parse(await readFile(cacheFile, "utf8")) as Record<string, unknown>;
    } else {
      const params = new URLSearchParams({ limit: "100", version: "latest" });
      if (cursor) params.set("cursor", cursor);
      const response = await fetch(`https://registry.modelcontextprotocol.io/v0/servers?${params}`, { headers: { "User-Agent": "AgentStack-Listing-Importer" }, signal: AbortSignal.timeout(30_000) });
      if (!response.ok) { warnings.push(`MCP Registry HTTP ${response.status} on page ${page}.`); break; }
      data = (await response.json()) as Record<string, unknown>;
      await mkdir(path.dirname(cacheFile), { recursive: true });
      await writeFile(cacheFile, JSON.stringify(data), "utf8");
    }
    const list = Array.isArray(data.servers) ? data.servers : [];
    servers += list.length;
    for (const item of list) {
      if (!isRecord(item) || !isRecord(item.server)) continue;
      const server = item.server;
      const url = githubUrlOf(server.repository) ?? githubUrlOf(server);
      if (!url) { noRepo++; continue; }
      const [, owner, name] = url.match(/github\.com\/([^/]+)\/([^/]+)$/i) ?? [];
      if (!owner || !name) { noRepo++; continue; }
      const packages = Array.isArray(server.packages) ? server.packages.filter(isRecord) : [];
      const npm = packages.find((p) => p.registryType === "npm" && typeof p.identifier === "string" && /^[a-z0-9@][a-z0-9._/-]*$/i.test(p.identifier));
      out.push({
        full_name: `${owner}/${name}`, name, owner, html_url: url,
        description: typeof server.description === "string" ? server.description : null,
        registryName: typeof server.title === "string" ? server.title : typeof server.name === "string" ? server.name : undefined,
        stars: 0, topics: ["mcp", "model-context-protocol"], license: null, pushed_at: null,
        archived: false, fork: false, type: "mcp", official: true,
        ...(npm ? { npmPackage: npm.identifier as string } : {}),
      });
    }
    cursor = isRecord(data.metadata) && typeof data.metadata.nextCursor === "string" ? data.metadata.nextCursor : "";
    if (!cursor || list.length === 0) break;
  }
  return { servers, noRepo };
}

const CATEGORY_RULES: Array<[string, RegExp]> = [
  ["Data & Databases", /\b(postgres|postgresql|sqlite|mysql|mariadb|database|sql|redis|supabase|mongodb|mongo|prisma|drizzle|elasticsearch|vector|qdrant|pinecone|chroma|duckdb|snowflake|bigquery|airtable|notion-database)\b/],
  ["DevOps & Cloud", /\b(docker|kubernetes|k8s|terraform|aws|azure|gcp|cloud|devops|ci-cd|cicd|github-actions|deploy|infrastructure|ansible|helm|vercel|netlify|cloudflare|monitoring|observability|grafana|prometheus|sentry)\b/],
  ["Security & Testing", /\b(security|vulnerability|pentest|testing|test|qa|audit|scan|scanner|auth|oauth|encryption|fuzz|playwright-test|e2e|lint)\b/],
  ["Web & Browser", /\b(browser|playwright|puppeteer|chrome|web|search|crawl|crawler|scraping|scraper|fetch|http|api-client|website|seo-web)\b/],
  ["AI & ML", /\b(llm|machine-learning|deep-learning|rag|embedding|embeddings|prompt-engineering|inference|nlp|computer-vision|image-generation|text-to-speech|speech-recognition|fine-tuning|transformer|neural)\b/],
  ["Design & UI", /\b(design|ui|ux|figma|frontend|css|tailwind|component|components|icon|icons|animation|3d|video|image|photo|drawing|canvas)\b/],
  ["Marketing", /\b(marketing|seo|campaign|social-media|ads|advertising|growth|analytics|email-marketing|copywriting|brand)\b/],
  ["Finance", /\b(finance|accounting|invoice|payment|payments|trading|stock|stocks|crypto|banking|budget|expense|stripe|billing)\b/],
  ["Content", /\b(pdf|document|documents|content|writing|markdown|blog|docs|documentation|translation|transcribe|notes|knowledge|wiki)\b/],
  ["Productivity", /\b(slack|notion|calendar|drive|linear|asana|discord|email|gmail|todo|task|tasks|project-management|productivity|workflow|automation|obsidian|trello|jira|spreadsheet|sheets)\b/],
  ["Business", /\b(crm|sales|business|ecommerce|e-commerce|shopify|hr|recruiting|legal|customer|support|erp|inventory)\b/],
];

const GENERIC_TOPICS = new Set(["mcp", "model-context-protocol", "mcp-server", "claude-code", "claude", "ai", "agent", "agents", "agent-skills", "agent-skill", "claude-skills", "claude-code-skills", "ai-agents", "llm", "anthropic", "openai", "gpt", "chatgpt", "claude-plugin", "claude-code-plugin"]);
function classify(name: string, description: string, topics: string[]): string {
  topics = topics.filter((t) => !GENERIC_TOPICS.has(t));
  let best = "Developer Tools"; let bestScore = 0;
  for (const [category, pattern] of CATEGORY_RULES) {
    const score = (pattern.test(topics.join(" ")) ? 3 : 0) + (pattern.test(name.toLowerCase()) ? 2 : 0) + (pattern.test(description.toLowerCase()) ? 1 : 0);
    if (score > bestScore) { bestScore = score; best = category; }
  }
  return best;
}

function trustScore(repo: { stars: number; pushed_at: string | null; license: string | null; official?: boolean; description: string; topics: string[] }): number {
  const stars = Math.min(40, 40 * Math.log10(1 + repo.stars) / Math.log10(1 + 100000));
  let recency = 6;
  if (repo.pushed_at) {
    const days = (Date.now() - Date.parse(repo.pushed_at)) / 86400000;
    recency = days <= 90 ? 20 : days <= 180 ? 16 : days <= 365 ? 12 : days <= 540 ? 8 : 4;
  }
  const completeness = (repo.description.length >= 80 ? 6 : repo.description.length >= 40 ? 4 : repo.description.length >= 15 ? 2 : 0)
    + (repo.topics.length >= 3 ? 5 : repo.topics.length >= 1 ? 3 : 0) + 4;
  return Math.min(97, Math.round(stars + recency + (repo.license ? 10 : 0) + (repo.official ? 15 : 0) + completeness));
}

function inferPermissions(text: string, type: ListingType): Permission[] {
  const lower = text.toLowerCase(); const perms: Permission[] = [];
  if (/\b(file|filesystem|directory|folder|workspace)\b/.test(lower)) perms.push("filesystem");
  if (/\b(shell|terminal|command|execute|script)\b/.test(lower)) perms.push("shell");
  if (type === "mcp" || /\b(network|http|https|api|fetch|remote)\b/.test(lower)) perms.push("network");
  if (/\b(browser|webpage|navigate|playwright|puppeteer)\b/.test(lower)) perms.push("browser");
  if (/\b(database|sql|postgres|sqlite|mysql)\b/.test(lower)) perms.push("database");
  return [...new Set(perms)];
}

const slugify = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64) || "listing";
const compatibleFor = (type: ListingType): ToolId[] => type === "plugin" ? ["claude-code"] : type === "skill" ? ["claude-code", "codex"] : [...ALL_TOOLS];

async function main(): Promise<void> {
  await mkdir(path.join(CACHE_DIR, "gh"), { recursive: true });
  const raw: Repo[] = [];
  for (const { type, base } of BASES) await fetchRange(type, base, 100, null, raw);
  const registry = await fetchRegistry(raw);

  // Merge duplicates by repo: highest-priority type, max stars, union topics, official sticky.
  const merged = new Map<string, Repo>();
  for (const repo of raw) {
    const key = repo.full_name.toLowerCase();
    const prev = merged.get(key);
    if (!prev) { merged.set(key, { ...repo }); continue; }
    if (TYPE_PRIORITY[repo.type] > TYPE_PRIORITY[prev.type]) prev.type = repo.type;
    if (repo.stars > prev.stars) { prev.stars = repo.stars; prev.description = repo.description ?? prev.description; prev.pushed_at = repo.pushed_at ?? prev.pushed_at; prev.license = repo.license ?? prev.license; }
    prev.topics = [...new Set([...prev.topics, ...repo.topics])];
    prev.official = prev.official || repo.official;
    prev.npmPackage = prev.npmPackage ?? repo.npmPackage;
    prev.registryName = prev.registryName ?? repo.registryName;
    prev.description = prev.description ?? repo.description;
    prev.pushed_at = prev.pushed_at ?? repo.pushed_at;
    prev.license = prev.license ?? repo.license;
  }

  const curatedRepos = new Set(listings.map((l) => l.githubUrl.replace(/\/(tree|blob)\/.*$/, "").replace(/\/$/, "").toLowerCase()));
  let existing: Listing[] = [];
  try { existing = await readExistingImported(); } catch { existing = []; }
  const existingByRepo = new Map(existing.map((l) => [l.githubUrl.replace(/\/$/, "").toLowerCase(), l]));
  const usedSlugs = new Set([...listings.map((l) => l.slug), ...existing.map((l) => l.slug)]);

  const stats = { raw: raw.length, merged: merged.size, registryServers: registry.servers, registryNoRepo: registry.noRepo, excludedAwesome: 0, excludedRegistryNoPackage: 0, excludedStale: 0, excludedNoDesc: 0, excludedCurated: 0, keptExisting: 0, added: 0 };
  const output = new Map<string, Listing>();

  // Preserve + enrich existing imported listings.
  for (const listing of existing) {
    const key = listing.githubUrl.replace(/\/$/, "").toLowerCase();
    const repo = merged.get(key.replace("https://github.com/", ""));
    const owner = listing.githubUrl.match(/github\.com\/([^/]+)/)?.[1] ?? listing.author;
    const enriched: Listing = {
      ...listing,
      iconUrl: `https://github.com/${owner}.png?size=128`,
      lastTested: IMPORT_DATE,
      ...(repo ? {
        type: TYPE_PRIORITY[repo.type] > TYPE_PRIORITY[listing.type] ? repo.type : listing.type,
        stars: Math.max(listing.stars, repo.stars),
        official: repo.official || listing.official,
        verified: Boolean(repo.official && repo.stars >= 100) || listing.verified,
        license: repo.license ?? listing.license,
        pushedAt: repo.pushed_at?.slice(0, 10) ?? listing.pushedAt,
        tags: [...new Set([...listing.tags, ...repo.topics])].slice(0, 8),
        install: { ...listing.install, ...(repo.npmPackage && !listing.install.npmPackage ? { npmPackage: repo.npmPackage, command: `npx -y ${repo.npmPackage}` } : {}) },
      } : {}),
    };
    enriched.category = classify(enriched.name, enriched.description, enriched.tags);
    if (enriched.type === "plugin") enriched.compatibleTools = ["claude-code"];
    enriched.trustScore = trustScore({ stars: enriched.stars, pushed_at: enriched.pushedAt ?? null, license: enriched.license ?? null, official: enriched.official, description: enriched.description, topics: enriched.tags });
    output.set(key, enriched);
    stats.keptExisting++;
  }

  // Add new quality listings.
  for (const repo of [...merged.values()].sort((a, b) => b.stars - a.stars)) {
    const key = repo.html_url.toLowerCase();
    if (output.has(key) || existingByRepo.has(key)) continue;
    if (curatedRepos.has(key)) { stats.excludedCurated++; continue; }
    const description = (repo.description ?? "").trim();
    if (!description) { stats.excludedNoDesc++; continue; }
    if (/^awesome[-_]/i.test(repo.name) || /awesome list/i.test(description)) { stats.excludedAwesome++; continue; }
    if (!repo.official && repo.pushed_at && Date.parse(repo.pushed_at) < RECENT_CUTOFF) { stats.excludedStale++; continue; }
    if (!repo.official && repo.stars < 100) continue;
    if (repo.official && repo.stars < 100 && !repo.npmPackage) { stats.excludedRegistryNoPackage++; continue; }
    let slug = slugify(repo.name);
    if (usedSlugs.has(slug)) slug = slugify(`${repo.owner}-${repo.name}`);
    let suffix = 2;
    while (usedSlugs.has(slug)) slug = `${slugify(`${repo.owner}-${repo.name}`)}-${suffix++}`;
    usedSlugs.add(slug);
    const category = classify(repo.name, description, repo.topics);
    const typeTag = repo.type === "mcp" ? "mcp" : repo.type === "skill" ? "agent-skill" : "claude-code-plugin";
    output.set(key, {
      id: `imported-${repo.type}-${slug}`,
      slug,
      name: repo.name,
      description: description.slice(0, 220),
      type: repo.type,
      category,
      tags: [...new Set([...repo.topics.filter((t) => !GENERIC_TOPICS.has(t)).slice(0, 5), typeTag])].slice(0, 6),
      githubUrl: repo.html_url,
      author: repo.owner,
      stars: repo.stars,
      toolsExposed: [repo.type === "mcp" ? "MCP server tools" : repo.type === "skill" ? "Apply skill instructions" : "Claude Code plugin"],
      requiredEnvVars: [],
      permissions: inferPermissions(`${repo.name} ${description} ${repo.topics.join(" ")}`, repo.type),
      compatibleTools: compatibleFor(repo.type),
      install: { ...(repo.npmPackage ? { npmPackage: repo.npmPackage, command: `npx -y ${repo.npmPackage}` } : {}), repoUrl: repo.html_url },
      trustScore: trustScore({ stars: repo.stars, pushed_at: repo.pushed_at, license: repo.license, official: repo.official, description, topics: repo.topics }),
      lastTested: IMPORT_DATE,
      verified: Boolean(repo.official && repo.stars >= 100),
      iconUrl: `https://github.com/${repo.owner}.png?size=128`,
      ...(repo.official ? { official: true } : {}),
      ...(repo.license ? { license: repo.license } : {}),
      ...(repo.pushed_at ? { pushedAt: repo.pushed_at.slice(0, 10) } : {}),
    });
    stats.added++;
  }

  const imported = [...output.values()].sort((a, b) => b.stars - a.stars || b.trustScore - a.trustScore);
  // Store slim: default-valued fields are re-filled in data/listings.ts.
  const slim = imported.map((l) => {
    const { toolsExposed, requiredEnvVars, permissions, compatibleTools, iconUrl, id, lastTested, install, ...rest } = l;
    return {
      ...rest,
      ...(install.npmPackage ? { install: { npmPackage: install.npmPackage, command: install.command } } : {}),
      ...(requiredEnvVars.length ? { requiredEnvVars } : {}),
      ...(permissions.length && !(permissions.length === 1 && permissions[0] === "network" && l.type === "mcp") ? { permissions } : {}),
      ...(l.type === "mcp" && compatibleTools.length !== ALL_TOOLS.length ? { compatibleTools } : {}),
    };
  });
  const chunkCount = await writeImportedChunks(slim);
  console.log(`Wrote ${slim.length} imported listings to ${chunkCount} chunk file(s) data/imported-1.json … imported-${chunkCount}.json — if the chunk count changed, update the imports in data/listings.ts.`);
  const byType: Record<string, number> = {}; const byCategory: Record<string, number> = {};
  for (const l of [...listings, ...imported]) { byType[l.type] = (byType[l.type] ?? 0) + 1; byCategory[l.category] = (byCategory[l.category] ?? 0) + 1; }
  const report = { date: IMPORT_DATE, stats, curated: listings.length, imported: imported.length, total: listings.length + imported.length, official: imported.filter((l) => l.official).length, verified: [...listings, ...imported].filter((l) => l.verified).length, byType, byCategory, categories: [...categories], warnings };
  await writeFile(path.join(CACHE_DIR, "report.json"), JSON.stringify(report, null, 2), "utf8");
  console.log(JSON.stringify(report, null, 2));
}

void main().catch((error: unknown) => { console.error(`Listing import failed: ${error instanceof Error ? error.message : String(error)}`); process.exitCode = 1; });
