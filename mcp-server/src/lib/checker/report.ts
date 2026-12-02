import { analyzeSkill } from "./analyze";
import type { SkillAnalysis, SkillFile } from "./types";

const severityPenalty = { critical: 30, high: 12, medium: 5, low: 2 } as const;

export function mergeSkillAnalyses(reports: SkillAnalysis[]): SkillAnalysis {
  if (!reports.length) throw new Error("At least one skill analysis is required.");
  const findings = reports.flatMap((report) => report.findings);
  const unique = findings.filter((finding, index) => findings.findIndex((other) => other.id === finding.id && other.file === finding.file && other.line === finding.line) === index);
  const score = Math.max(0, 100 - unique.reduce((sum, finding) => sum + severityPenalty[finding.severity], 0));
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const verdict = unique.some((finding) => finding.severity === "critical") || score < 50 ? "Do Not Install" : score < 80 || unique.some((finding) => finding.severity === "high") ? "Use With Caution" : "Safe";
  return {
    ...reports[0],
    score,
    grade,
    verdict,
    findings: unique,
    permissions: [...new Set(reports.flatMap((report) => report.permissions))],
    tokenEstimate: reports.reduce((sum, report) => sum + report.tokenEstimate, 0),
    checks: {
      frontmatter: reports.every((report) => report.checks.frontmatter),
      name: reports.every((report) => report.checks.name),
      description: reports.every((report) => report.checks.description),
      files: reports.every((report) => report.checks.files),
    },
  };
}

export function analyzeSkillFiles(files: SkillFile[], relatedFiles: SkillFile[] = [], repoPaths?: string[]): SkillAnalysis {
  if (!files.length) throw new Error("No SKILL.md content was found to analyze.");
  const reports = files.map((file) => {
    const report = analyzeSkill(file.content, relatedFiles, repoPaths, file.path);
    return {
      ...report,
      findings: report.findings.map((finding) => ({
        ...finding,
        file: finding.file === "SKILL.md" ? file.path : finding.file,
      })),
    };
  });
  return mergeSkillAnalyses(reports);
}
