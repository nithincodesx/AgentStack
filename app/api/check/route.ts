import { NextResponse } from "next/server";
import { analyzeGitHubSkillRepository, parseGitHubRepositoryUrl } from "@/lib/checker/github";
import { analyzeSkill } from "@/lib/checker/analyze";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_SKILL_BYTES = 250_000;

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  return NextResponse.json(body, { ...init, headers });
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse({ error: "Send either { skillMd } or { githubUrl }." }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  const hasSkill = typeof input.skillMd === "string";
  const hasRepository = typeof input.githubUrl === "string";
  if (hasSkill === hasRepository) {
    return jsonResponse({ error: "Send exactly one of skillMd or githubUrl." }, { status: 400 });
  }

  if (hasSkill) {
    const skillMd = input.skillMd as string;
    if (!skillMd.trim()) return jsonResponse({ error: "skillMd cannot be empty." }, { status: 400 });
    if (Buffer.byteLength(skillMd, "utf8") > MAX_SKILL_BYTES) {
      return jsonResponse({ error: "skillMd exceeds the 250 KB safety limit." }, { status: 413 });
    }
    return jsonResponse({
      ...analyzeSkill(skillMd),
      source: { type: "skillMd" },
      warnings: [],
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const githubUrl = input.githubUrl as string;
  if (!parseGitHubRepositoryUrl(githubUrl)) {
    return jsonResponse({ error: "Enter a public https://github.com/owner/repository URL." }, { status: 400 });
  }
  try {
    const result = await analyzeGitHubSkillRepository(githubUrl);
    return jsonResponse({
      ...result.report,
      source: { type: "github", url: githubUrl },
      filesAnalyzed: result.files.length + result.relatedFiles.length,
      warnings: result.warnings,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The GitHub repository could not be checked.";
    const status = message.startsWith("No SKILL.md") ? 404 : 502;
    return jsonResponse({ error: message }, { status });
  }
}
