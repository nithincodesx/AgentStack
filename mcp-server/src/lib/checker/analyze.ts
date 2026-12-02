import { securityRules } from "./rules";
import type { Finding, Rule, SkillAnalysis, SkillFile } from "./types";

function matchedFindings(content: string, file?: string, rules: Rule[] = securityRules): Finding[] {
  const findings: Finding[] = [];
  content.split(/\r?\n/).forEach((line, index) => {
    for (const rule of rules) {
      let encodedCommand = false;
      if (rule.id === "hidden-instructions") {
        const blobs = line.match(/[A-Za-z0-9+/]{32,}={0,2}/g) ?? [];
        encodedCommand = blobs.some((blob) => {
          if (blob.length % 4 === 1) return false;
          try {
            const decoded = atob(blob.padEnd(blob.length + ((4 - blob.length % 4) % 4), "="));
            return /(?:#!\s*\/.*(?:sh|python)|\b(?:curl|wget|rm\s+-|chmod|sudo|powershell|drop\s+table|npm\s+install)\b)/i.test(decoded);
          } catch {
            return false;
          }
        });
      }
      if (rule.pattern.test(line) || encodedCommand) {
        findings.push({
          id: rule.id,
          severity: rule.severity,
          title: rule.title,
          explanation: rule.explanation,
          recommendation: rule.recommendation,
          line: index + 1,
          excerpt: line.trim().slice(0, 320),
          ...(file ? { file } : {}),
        });
      }
    }
  });
  return findings;
}

const severityPenalty = { critical: 30, high: 12, medium: 5, low: 2 } as const;
const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 } as const;

export function analyzeSkill(skillText: string, relatedFiles: SkillFile[] = [], repoPaths?: string[], skillPath = "SKILL.md"): SkillAnalysis {
  const frontmatterMatch = skillText.match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\s*\r?\n|$)/);
  const frontmatter = frontmatterMatch?.[1] ?? "";
  const name = frontmatter.match(/^name:\s*(.+)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "") ?? "";
  const description = frontmatter.match(/^description:\s*(.+)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "") ?? "";
  const saneName = name.length >= 2 && name.length <= 64 && /^[a-z0-9][a-z0-9_-]*$/i.test(name);
  const filesPresent = repoPaths !== undefined;
  const findings = matchedFindings(skillText, "SKILL.md");
  for (const file of relatedFiles) findings.push(...matchedFindings(file.content, file.path));
  if (!/\b(?:error|failure|fail|stop|unable|cannot|could not)\b/i.test(skillText)) {
    findings.push({ id: "missing-error-handling", severity: "medium", title: "No error-handling guidance", explanation: "The skill does not explain what to do when an operation fails.", recommendation: "Add instructions to surface errors, stop on unexpected failures, and ask before workarounds.", line: 1, excerpt: skillText.split(/\r?\n/, 1)[0] ?? "" });
  }

  if (!frontmatterMatch) findings.push({ id: "missing-frontmatter", severity: "medium", title: "Missing YAML frontmatter", explanation: "No YAML frontmatter block was found at the start of this skill.", recommendation: "Add a YAML block with a concise name and description at the top of SKILL.md.", line: 1, excerpt: skillText.split(/\r?\n/, 1)[0] ?? "" });
  if (frontmatterMatch && !saneName) findings.push({ id: "invalid-name", severity: "medium", title: "Name field is missing or invalid", explanation: "The name should be 2–64 characters and use letters, numbers, hyphens, or underscores.", recommendation: "Set a concise kebab-case name such as `project-review`.", line: 2, excerpt: frontmatter.split(/\r?\n/).find((line) => line.startsWith("name:")) ?? "name: (missing)" });
  if (frontmatterMatch && (!description || description.length < 20 || description.length > 300)) findings.push({ id: "invalid-description", severity: "medium", title: "Description is missing or unclear", explanation: "The description is absent or outside the recommended 20–300 character range.", recommendation: "Write a specific 20–300 character description that explains when to use the skill.", line: 2, excerpt: frontmatter.split(/\r?\n/).find((line) => line.startsWith("description:")) ?? "description: (missing)" });
  if (frontmatterMatch && description && /\b(?:read[- ]only|offline|local only)\b/i.test(description) && /\b(?:write|delete|remove|send|upload|post|network|fetch)\b/i.test(skillText.slice(frontmatterMatch[0].length))) {
    const mismatchLine = skillText.split(/\r?\n/).findIndex((line) => /\b(?:write|delete|remove|send|upload|post|network|fetch)\b/i.test(line));
    findings.push({ id: "description-mismatch", severity: "medium", title: "Description does not match instructions", explanation: "The description claims read-only or local behavior, but the body mentions changing files or network activity.", recommendation: "Align the description with the actual behavior, or remove the actions that exceed the stated scope.", line: Math.max(1, mismatchLine + 1), excerpt: skillText.split(/\r?\n/)[Math.max(0, mismatchLine)] ?? "" });
  }
  if (repoPaths) findings.push(...checkReferencedFiles(skillText, repoPaths, skillPath));
  const tokenEstimate = Math.ceil((skillText.length + relatedFiles.reduce((sum, file) => sum + file.content.length, 0)) / 4);
  if (tokenEstimate > 12000) findings.push({ id: "large-skill", severity: "low", title: "Large skill payload", explanation: `The combined skill content is approximately ${tokenEstimate.toLocaleString()} tokens, which may consume substantial context.`, recommendation: "Keep core instructions concise and move optional reference material into separate files.", line: 1, excerpt: `Estimated ${tokenEstimate} tokens` });

  const normalized = skillText.toLowerCase();
  const permissions = ["filesystem", "shell", "network", "browser", "database"].filter((permission) => {
    const terms: Record<string, RegExp> = {
      filesystem: /\b(file|filesystem|directory|folder|read|write)\b/,
      shell: /\b(shell|terminal|command|execute|run)\b/,
      network: /\b(network|http|url|api|fetch|request)\b/,
      browser: /\b(browser|webpage|website|navigate|click)\b/,
      database: /\b(database|sql|query|table|postgres|sqlite)\b/,
    };
    return terms[permission].test(normalized);
  });
  const compatibility: SkillAnalysis["compatibility"] = {
    copilot: "Likely",
    cursor: "Likely",
    "claude-code": "Likely",
    codex: "Likely",
    windsurf: "Partial",
  };
  if (/\btools:\s*\n\s+-\s/.test(frontmatter)) {
    compatibility.cursor = "Partial";
    compatibility.codex = "Partial";
    compatibility.windsurf = "Unclear";
  }

  const uniqueFindings = findings.filter((finding, index) => findings.findIndex((other) => other.id === finding.id && other.file === finding.file && other.line === finding.line) === index);
  const score = Math.max(0, 100 - uniqueFindings.reduce((sum, finding) => sum + severityPenalty[finding.severity], 0));
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const verdict = uniqueFindings.some((finding) => finding.severity === "critical") || score < 50 ? "Do Not Install" : score < 80 || uniqueFindings.some((finding) => finding.severity === "high") ? "Use With Caution" : "Safe";
  return {
    score,
    grade,
    verdict,
    findings: uniqueFindings.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity] || a.line - b.line),
    permissions,
    compatibility,
    tokenEstimate,
    checks: { frontmatter: Boolean(frontmatterMatch), name: saneName, description: description.length >= 20 && description.length <= 300, files: filesPresent },
  };
}

export function checkReferencedFiles(skillText: string, files: string[], skillPath = "SKILL.md"): Finding[] {
  const available = new Set(files.map((file) => file.replace(/\\/g, "/").toLowerCase()));
  const findings: Finding[] = [];
  const folder = skillPath.includes("/") ? skillPath.slice(0, skillPath.lastIndexOf("/") + 1).toLowerCase() : "";
  const referencePatterns = [/\]\(([^)]+)\)/g, /(?:^|\s)([A-Za-z0-9_./-]+\.(?:sh|py|js|ts))\b/g];
  const resolvePath = (value: string) => {
    const segments = value.split("/");
    const normalized: string[] = [];
    for (const segment of segments) {
      if (segment === "..") normalized.pop();
      else if (segment && segment !== ".") normalized.push(segment);
    }
    return normalized.join("/");
  };
  skillText.split(/\r?\n/).forEach((line, index) => {
    for (const referencePattern of referencePatterns) {
      referencePattern.lastIndex = 0;
      for (const match of line.matchAll(referencePattern)) {
        const rawReference = (match[1] ?? match[2] ?? "").split(/[?#]/, 1)[0].replace(/\\/g, "/").toLowerCase();
        if (!rawReference || /^(?:https?:|mailto:|#)/i.test(rawReference)) continue;
        const reference = resolvePath(`${folder}${rawReference}`);
        if (!available.has(reference) && !available.has(resolvePath(rawReference))) {
          findings.push({ id: "missing-reference", severity: "medium", title: "Referenced file not found", explanation: `The skill references “${rawReference}”, but this file was not found in the repository tree.`, recommendation: "Add the referenced file or correct the relative path.", line: index + 1, excerpt: line.trim(), file: skillPath });
        }
      }
    }
  });
  return findings;
}
