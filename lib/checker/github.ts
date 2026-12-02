import { analyzeSkillFiles } from "./report";
import type { SkillAnalysis, SkillFile } from "./types";

const githubHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "AgentStack-Skill-Checker",
};
const MAX_FILE_BYTES = 250_000;

interface GitHubTreeEntry {
  path: string;
  type: "blob" | "tree" | "commit";
  size?: number;
}

interface GitHubTreeResponse {
  tree?: GitHubTreeEntry[];
  truncated?: boolean;
}

interface GitHubContentResponse {
  type?: string;
  encoding?: string;
  content?: string;
}

interface GitHubMetadataResponse {
  default_branch?: string;
}

export interface GitHubSkillAnalysis {
  report: SkillAnalysis;
  files: SkillFile[];
  relatedFiles: SkillFile[];
  repoPaths: string[];
  warnings: string[];
}

export function parseGitHubRepositoryUrl(input: string): { owner: string; repo: string } | null {
  try {
    const url = new URL(input);
    if (url.protocol !== "https:" || url.hostname.toLowerCase() !== "github.com") return null;
    const [owner, repository] = url.pathname.split("/").filter(Boolean);
    const repo = repository?.replace(/\.git$/i, "");
    if (!owner || !repo || !/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) return null;
    return { owner, repo };
  } catch {
    return null;
  }
}

async function fetchGitHubJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: githubHeaders,
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) {
    const reason = response.status === 404
      ? "Repository or file not found."
      : response.status === 403
        ? "GitHub API rate limit reached. Try again later."
        : `GitHub returned HTTP ${response.status}.`;
    throw new Error(reason);
  }
  return response.json() as Promise<T>;
}

function decodeContent(content: GitHubContentResponse): string {
  if (content.type !== "file" || content.encoding !== "base64" || !content.content) return "";
  const decoded = Buffer.from(content.content.replace(/\s/g, ""), "base64").toString("utf8");
  if (Buffer.byteLength(decoded, "utf8") > MAX_FILE_BYTES) throw new Error("A referenced file exceeds the 250 KB safety limit.");
  return decoded;
}

export async function analyzeGitHubSkillRepository(input: string): Promise<GitHubSkillAnalysis> {
  const repo = parseGitHubRepositoryUrl(input);
  if (!repo) throw new Error("Enter a public https://github.com/owner/repository URL.");

  const base = `https://api.github.com/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}`;
  const metadata = await fetchGitHubJson<GitHubMetadataResponse>(base);
  const branch = metadata.default_branch ?? "main";
  const tree = await fetchGitHubJson<GitHubTreeResponse>(`${base}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
  const entries = (tree.tree ?? []).filter((entry) => entry.type === "blob");
  const allSkillPaths = entries.filter((entry) => entry.path.split("/").pop()?.toLowerCase() === "skill.md");
  const skillPaths = allSkillPaths.slice(0, 8);
  if (!skillPaths.length) throw new Error("No SKILL.md file was found in the repository tree.");

  const files: SkillFile[] = [];
  for (const skill of skillPaths) {
    if ((skill.size ?? 0) > MAX_FILE_BYTES) throw new Error(`${skill.path} exceeds the 250 KB safety limit.`);
    const file = await fetchGitHubJson<GitHubContentResponse>(`${base}/contents/${skill.path.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(branch)}`);
    files.push({ path: skill.path, content: decodeContent(file) });
  }

  const byLowerPath = new Map(entries.map((entry) => [entry.path.toLowerCase(), entry]));
  const referenced = new Map<string, GitHubTreeEntry>();
  const referencePattern = /(?:\]\(([^)]+\.(?:sh|py|js|ts))\)|(?:^|\s)([A-Za-z0-9_./-]+\.(?:sh|py|js|ts))\b)/gm;
  for (const skill of files) {
    const folder = skill.path.includes("/") ? skill.path.slice(0, skill.path.lastIndexOf("/") + 1) : "";
    for (const line of skill.content.split(/\r?\n/)) {
      referencePattern.lastIndex = 0;
      for (const match of line.matchAll(referencePattern)) {
        const reference = (match[1] ?? match[2] ?? "").split(/[?#]/, 1)[0].replace(/^\.\//, "");
        const entry = byLowerPath.get(`${folder}${reference}`.toLowerCase()) ?? byLowerPath.get(reference.toLowerCase());
        if (entry) referenced.set(entry.path, entry);
      }
    }
  }

  const allReferenced = [...referenced.values()];
  const relatedFiles: SkillFile[] = [];
  for (const entry of allReferenced.slice(0, 20)) {
    if ((entry.size ?? 0) > MAX_FILE_BYTES) throw new Error(`${entry.path} exceeds the 250 KB safety limit.`);
    const file = await fetchGitHubJson<GitHubContentResponse>(`${base}/contents/${entry.path.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(branch)}`);
    relatedFiles.push({ path: entry.path, content: decodeContent(file) });
  }

  const warnings: string[] = [];
  if (tree.truncated) warnings.push("GitHub truncated the repository tree. Some file-existence checks may be incomplete.");
  if (entries.length > 20_000) warnings.push("The repository tree is large; only the first 20,000 paths are included in link checks.");
  if (allSkillPaths.length > skillPaths.length) warnings.push("Only the first eight SKILL.md files were analyzed.");
  if (allReferenced.length > relatedFiles.length) warnings.push("Only the first 20 referenced scripts were analyzed.");
  const repoPaths = entries.slice(0, 20_000).map((entry) => entry.path);

  return {
    report: analyzeSkillFiles(files, relatedFiles, repoPaths),
    files,
    relatedFiles,
    repoPaths,
    warnings,
  };
}
