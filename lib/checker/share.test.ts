import { describe, expect, it } from "vitest";
import { analyzeSkill } from "./analyze";
import { safeFixture } from "./fixtures";
import { decodeReportData, encodeReportData } from "./share";

describe("shareable security reports", () => {
  it("round-trips an encoded analysis report", () => {
    const report = { ...analyzeSkill(safeFixture), title: "safe fixture", checkedAt: "2025-03-01T12:00:00.000Z" };
    const decoded = decodeReportData(encodeReportData(report));
    expect(decoded).toEqual(report);
  });

  it("rejects malformed or oversized report data", () => {
    expect(decodeReportData("not-json")).toBeNull();
    expect(decodeReportData("x".repeat(500_001))).toBeNull();
  });
});
