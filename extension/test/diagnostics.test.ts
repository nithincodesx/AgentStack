import { describe, expect, it } from "vitest";
import { diagnosticLevel, mapFindingsToDiagnostics } from "../src/diagnostics";
import type { Finding } from "../src/checker/types";

const finding = (severity: Finding["severity"], line = 4): Finding => ({
  id: `test-${severity}`,
  severity,
  title: `${severity} issue`,
  explanation: "Why this is a problem.",
  recommendation: "How to fix it.",
  line,
  excerpt: "example",
});

describe("diagnostic mapping", () => {
  it("maps security and quality severities to VS Code diagnostic levels", () => {
    expect(diagnosticLevel("critical")).toBe("Error");
    expect(diagnosticLevel("high")).toBe("Error");
    expect(diagnosticLevel("medium")).toBe("Warning");
    expect(diagnosticLevel("low")).toBe("Information");
  });

  it("keeps the exact source line and includes explanation and fix details", () => {
    const [diagnostic] = mapFindingsToDiagnostics([finding("high", 12)], "low");
    expect(diagnostic.line).toBe(12);
    expect(diagnostic.message).toContain("Why this is a problem.");
    expect(diagnostic.message).toContain("How to fix it.");
  });

  it("shows structural quality findings as information", () => {
    const quality = { ...finding("medium"), id: "missing-frontmatter" };
    expect(mapFindingsToDiagnostics([quality], "low")[0].level).toBe("Information");
  });

  it("filters findings below the configured minimum severity", () => {
    const results = mapFindingsToDiagnostics(
      [finding("critical"), finding("high"), finding("medium"), finding("low")],
      "medium",
    );
    expect(results.map((result) => result.severity)).toEqual([
      "critical",
      "high",
      "medium",
    ]);
  });
});
