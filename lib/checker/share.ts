import type { Finding, SkillAnalysis } from "./types";

export interface SharedReport extends SkillAnalysis {
  title: string;
  checkedAt: string;
}

export interface ReportHistoryEntry {
  id: string;
  title: string;
  score: number;
  grade: SkillAnalysis["grade"];
  verdict: SkillAnalysis["verdict"];
  checkedAt: string;
  url: string;
}

const toolIds = ["copilot", "cursor", "claude-code", "codex", "windsurf"] as const;
const compatibilityStatuses = ["Likely", "Partial", "Unclear"] as const;

export function encodeReportData(report: SharedReport): string {
  return encodeURIComponent(JSON.stringify(report));
}

export function decodeReportData(data: string): SharedReport | null {
  if (data.length > 500_000) return null;
  try {
    const json = data.startsWith("%7B") ? decodeURIComponent(data) : data;
    const value: unknown = JSON.parse(json);
    if (!value || typeof value !== "object") return null;
    const report = value as Partial<SharedReport>;
    const compatibility = report.compatibility;
    const checks = report.checks;
    if (
      typeof report.title !== "string"
      || typeof report.checkedAt !== "string"
      || typeof report.score !== "number"
      || !Number.isInteger(report.score)
      || report.score < 0
      || report.score > 100
      || !["A", "B", "C", "D", "F"].includes(String(report.grade))
      || !["Safe", "Use With Caution", "Do Not Install"].includes(String(report.verdict))
      || !Array.isArray(report.findings)
      || !report.findings.every(isFinding)
      || report.findings.length > 2_000
      || !Array.isArray(report.permissions)
      || !report.permissions.every((permission) => ["filesystem", "shell", "network", "browser", "database"].includes(String(permission)))
      || !isCompatibility(compatibility)
      || !Number.isInteger(report.tokenEstimate)
      || (report.tokenEstimate ?? -1) < 0
      || !checks
      || typeof checks !== "object"
      || !["frontmatter", "name", "description", "files"].every((key) => typeof checks[key as keyof typeof checks] === "boolean")
    ) return null;
    return report as SharedReport;
  } catch {
    return null;
  }
}

function isFinding(value: unknown): value is Finding {
  if (!value || typeof value !== "object") return false;
  const finding = value as Partial<Finding>;
  return typeof finding.id === "string"
    && ["critical", "high", "medium", "low"].includes(String(finding.severity))
    && typeof finding.title === "string"
    && typeof finding.explanation === "string"
    && typeof finding.recommendation === "string"
    && Number.isInteger(finding.line)
    && typeof finding.excerpt === "string"
    && (finding.file === undefined || typeof finding.file === "string");
}

function isCompatibility(value: unknown): value is SkillAnalysis["compatibility"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const entries = Object.entries(value);
  return entries.length > 0 && entries.every(([tool, status]) =>
    toolIds.includes(tool as typeof toolIds[number]) && compatibilityStatuses.includes(status as typeof compatibilityStatuses[number]),
  );
}
