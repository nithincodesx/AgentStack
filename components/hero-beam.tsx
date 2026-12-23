"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/**
 * Magic UI Animated Beam pattern, de-AI/sharp version approved by user:
 * flat site tokens, 1px borders, thin solid beams, small solid mint dots
 * travelling card -> hub on a seamless 4s loop. No glow, no gradients.
 */
export interface BeamTool {
  name: string;
  score: number;
  owner: string;
  slug?: string;
}

// Approved 12 (WhatsApp reference); page.tsx overrides score/slug from
// live catalog data, these are fallbacks matching the approved frame.
const left: BeamTool[] = [
  { name: "GitHub MCP", score: 92, owner: "github", slug: "github-mcp-server" },
  { name: "Brave Search", score: 84, owner: "brave", slug: "brave-search-mcp-server" },
  { name: "Cloudflare", score: 83, owner: "cloudflare", slug: "mcp-server-cloudflare" },
  { name: "n8n", score: 75, owner: "n8n-io", slug: "n8n" },
  { name: "Azure DevOps", score: 85, owner: "microsoft", slug: "azure-devops-mcp" },
  { name: "pgEdge PG", score: 79, owner: "pgEdge", slug: "pgedge-postgres-mcp" },
];
const right: BeamTool[] = [
  { name: "Google MCP", score: 92, owner: "google", slug: "mcp-toolbox" },
  { name: "Terraform", score: 84, owner: "hashicorp", slug: "terraform-mcp-server" },
  { name: "Grafana", score: 83, owner: "grafana", slug: "mcp-grafana" },
  { name: "Claude", score: 81, owner: "anthropics", slug: "claude-plugins-official" },
  { name: "Vercel", score: 79, owner: "vercel", slug: "next-devtools-mcp" },
  { name: "Figma", score: 73, owner: "figma", slug: "mcp-server-guide" },
];

// Row centres (% of stage height) and hub-edge endpoints, matched to approved frame.
const rows = [7, 24.2, 41.4, 58.6, 75.8, 93];
const hubEdge = [43, 39.5, 37.8, 37.8, 39.5, 43];

function Card({ name, score, owner, slug }: BeamTool) {
  const inner = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- real GitHub owner logos */}
      <img src={`/icons/beam/${owner}.svg`} alt="" width={32} height={32} loading="eager" />
      <span className="beam-card-copy"><strong>{name}</strong><small>trust score</small></span>
      <span className="beam-score">{score}<small>/100</small></span>
    </>
  );
  return slug ? (
    <Link className="beam-card" href={`/listing/${slug}`} aria-label={`${name}, trust score ${score} of 100`}>
      {inner}
    </Link>
  ) : (
    <div className="beam-card">{inner}</div>
  );
}

export function HeroBeam({ count, leftTools = left, rightTools = right }: { count: number; leftTools?: BeamTool[]; rightTools?: BeamTool[] }) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const beams = rows.flatMap((y, i) => [
    { d: `M36 ${y} L${hubEdge[i]} 50`, begin: -(i * 0.67) },
    { d: `M64 ${y} L${100 - hubEdge[i]} 50`, begin: -(i * 0.67 + 0.33) },
  ]);

  return (
    <aside className="hero-beam" aria-label={`${count.toLocaleString("en-US")} tools trust-scored before install`}>
      <div className="beam-stage">
        <svg className="beam-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {beams.map((b, i) => (
            <path key={i} d={b.d} className="beam-line" vectorEffect="non-scaling-stroke" />
          ))}
          {!reduced && beams.map((b, i) => (
            <g key={`d${i}`}>
              {[0, -2].map((off) => (
                <circle key={off} r="0.55" className="beam-dot">
                  <animateMotion dur="4s" begin={`${b.begin + off}s`} repeatCount="indefinite" path={b.d} />
                </circle>
              ))}
            </g>
          ))}
        </svg>
        <div className="beam-col">{leftTools.map((t) => <Card key={t.name} {...t} />)}</div>
        <div className="beam-hub">
          <small>YOUR AGENT</small>
          <strong>{count.toLocaleString("en-US")}</strong>
          <span>tools scored</span>
        </div>
        <div className="beam-col">{rightTools.map((t) => <Card key={t.name} {...t} />)}</div>
      </div>
    </aside>
  );
}
