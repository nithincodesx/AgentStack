import { ImageResponse } from "next/og";
import { getListing } from "@/data/listings";

// Node runtime: this route imports the full 23k-listing catalog, which
// exceeds Vercel's 1MB Edge Function limit (was 2.85MB). ImageResponse
// is supported on Node in Next 15, keeping per-listing OG images for all.
export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = getListing(slug);
  const name = listing?.name ?? "AgentStack listing";
  const description = listing?.description ?? "Trusted MCP servers and agent skills.";
  const score = listing?.trustScore ?? 0;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0a0c0d", color: "#f0f3f1", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", fontSize: 24, color: "#a7e6bd", letterSpacing: 4 }}>AGENTSTACK · TRUSTED TOOLS</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", fontSize: 68, fontWeight: 700 }}>{name}</div>
        <div style={{ display: "flex", fontSize: 28, lineHeight: 1.4, color: "#b4bfba" }}>{description.slice(0, 150)}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 26, color: "#a7e6bd" }}>
        <span>Reviewed source · Tool-ready install</span><span>Trust score {score}/100</span>
      </div>
    </div>,
    { ...size },
  );
}
