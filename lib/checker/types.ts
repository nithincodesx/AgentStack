export type FindingSeverity = "critical" | "high" | "medium" | "low";

export interface Finding {
  id: string;
  severity: FindingSeverity;
  title: string;
  explanation: string;
  recommendation: string;
  line: number;
  excerpt: string;
  file?: string;
}

export interface SkillFile {
  path: string;
  content: string;
}

export interface SkillAnalysis {
  score: number;
  grade: "A" | "B" | "C" | "D" | "F";
  verdict: "Safe" | "Use With Caution" | "Do Not Install";
  findings: Finding[];
  permissions: string[];
  compatibility: Record<string, "Likely" | "Partial" | "Unclear">;
  tokenEstimate: number;
  checks: { frontmatter: boolean; name: boolean; description: boolean; files: boolean };
}

export interface Rule {
  id: string;
  severity: FindingSeverity;
  title: string;
  explanation: string;
  recommendation: string;
  pattern: RegExp;
}
