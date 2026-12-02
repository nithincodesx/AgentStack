import { describe, expect, it } from "vitest";
import { OPTIONS, POST } from "./route";
import { safeFixture } from "@/lib/checker/fixtures";

function request(body: unknown): Request {
  return new Request("http://localhost/api/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/check", () => {
  it("returns the complete analysis for pasted skill text", async () => {
    const response = await POST(request({ skillMd: safeFixture }));
    const report = await response.json();
    expect(response.status).toBe(200);
    expect(report).toMatchObject({
      score: 100,
      grade: "A",
      verdict: "Safe",
      source: { type: "skillMd" },
      warnings: [],
    });
    expect(report.findings).toEqual([]);
    expect(report.compatibility.copilot).toBe("Likely");
  });

  it("rejects ambiguous, empty, and oversized inputs", async () => {
    expect((await POST(request({}))).status).toBe(400);
    expect((await POST(request({ skillMd: "", githubUrl: "https://github.com/a/b" }))).status).toBe(400);
    expect((await POST(request({ skillMd: "x".repeat(250_001) }))).status).toBe(413);
  });

  it("supports cross-origin embeds with explicit preflight and response headers", async () => {
    const response = await POST(request({ skillMd: safeFixture }));
    const preflight = OPTIONS();
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("Access-Control-Allow-Methods")).toContain("POST");
  });
});
