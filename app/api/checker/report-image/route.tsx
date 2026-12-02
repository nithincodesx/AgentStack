import { ImageResponse } from "next/og";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const score = Math.max(0, Math.min(100, Number(params.get("score")) || 0));
  const grade = ["A", "B", "C", "D", "F"].includes(params.get("grade") ?? "") ? params.get("grade") : "F";
  const title = (params.get("title") ?? "Skill security check").slice(0, 100);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0a0c0d", color: "#f0f3f1", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", fontSize: 24, color: "#a7e6bd", letterSpacing: 4 }}>AGENTSTACK · SECURITY REPORT</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", fontSize: 54, fontWeight: 700 }}>{title}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 132, fontWeight: 800, color: score >= 80 ? "#a7e6bd" : score >= 50 ? "#f6b95d" : "#ff7651" }}>{score}</div>
          <div style={{ display: "flex", fontSize: 48, color: "#9aa6a1" }}>/ 100 · Grade {grade}</div>
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 26, color: "#b4bfba" }}>Static rules. Transparent findings. No LLM required.</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
