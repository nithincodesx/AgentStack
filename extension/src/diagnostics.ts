import type { Finding, FindingSeverity } from "./checker/types";

export type DiagnosticLevel = "Error" | "Warning" | "Information";

const rank: Record<FindingSeverity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const qualityFindingIds = new Set([
  "missing-error-handling",
  "missing-frontmatter",
  "invalid-name",
  "invalid-description",
  "description-mismatch",
  "missing-reference",
]);

export interface FindingDiagnostic {
  line: number;
  severity: FindingSeverity;
  level: DiagnosticLevel;
  message: string;
  finding: Finding;
}

export function diagnosticLevel(severity: FindingSeverity): DiagnosticLevel {
  if (severity === "critical" || severity === "high") return "Error";
  if (severity === "medium") return "Warning";
  return "Information";
}

function levelForFinding(finding: Finding): DiagnosticLevel {
  if (qualityFindingIds.has(finding.id)) return "Information";
  return diagnosticLevel(finding.severity);
}

export function mapFindingsToDiagnostics(
  findings: Finding[],
  minimum: FindingSeverity,
): FindingDiagnostic[] {
  return findings
    .filter((finding) => rank[finding.severity] <= rank[minimum])
    .map((finding) => ({
      line: Math.max(1, finding.line),
      severity: finding.severity,
      level: levelForFinding(finding),
      message: `${finding.title}\n\n${finding.explanation}\n\nSuggested fix: ${finding.recommendation}`,
      finding,
    }));
}
