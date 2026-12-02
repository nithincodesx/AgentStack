import { NextResponse } from "next/server";
import { analyzeGitHubSkillRepository, parseGitHubRepositoryUrl } from "@/lib/checker/github";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const repoUrl = new URL(request.url).searchParams.get("url") ?? "";
  if (!parseGitHubRepositoryUrl(repoUrl)) {
    return NextResponse.json({ error: "Enter a public https://github.com/owner/repository URL." }, { status: 400 });
  }

  try {
    const result = await analyzeGitHubSkillRepository(repoUrl);
    return NextResponse.json({
      files: result.files,
      relatedFiles: result.relatedFiles,
      repoPaths: result.repoPaths,
      warning: result.warnings.length ? result.warnings.join(" ") : undefined,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The GitHub repository could not be checked.";
    const status = message.startsWith("No SKILL.md") ? 404 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
