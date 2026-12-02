import type { SkillAnalysis } from "./checker/types";

export type ScoreColor = "green" | "yellow" | "red";

export function scoreColor(grade: SkillAnalysis["grade"]): ScoreColor {
  if (grade === "A" || grade === "B") return "green";
  if (grade === "C") return "yellow";
  return "red";
}

export function gradeForScore(score: number): SkillAnalysis["grade"] {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}
