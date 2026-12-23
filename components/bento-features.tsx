"use client";

import Link from "next/link";
import { ArrowUpRight, Blocks, Clapperboard, Layers, PlugZap, Repeat2, ShieldCheck, Wallet } from "lucide-react";

interface BentoFeaturesProps {
  catalogCount: number;
  freeProviders: number;
  freeTiers: number;
  videoSkills: number;
  videoStars: string;
}

/**
 * Bento grid of AgentStack sections — every count is real catalog data.
 * Magic Card-style cursor spotlight (own implementation): pointer position
 * is written to --mx/--my on the hovered cell; CSS paints a very subtle
 * mint radial. Disabled for reduced motion / touch via CSS.
 */
export function BentoFeatures({ catalogCount, freeProviders, freeTiers, videoSkills, videoStars }: BentoFeaturesProps) {
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(".bento-cell");
    if (!cell) return;
    const rect = cell.getBoundingClientRect();
    cell.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    cell.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };
  return (
    <div className="bento" onPointerMove={onPointerMove}>
      <Link className="bento-cell bento-wide" href="/checker">
        <span className="bento-icon"><ShieldCheck aria-hidden="true" /></span>
        <span className="eyebrow">Security checker</span>
        <strong>Test a skill before you trust it.</strong>
        <p>Scan any SKILL.md line by line — secrets, prompt injection, unsafe calls — in your browser. Nothing leaves your machine.</p>
        <span className="bento-cta">Open the checker <ArrowUpRight aria-hidden="true" /></span>
      </Link>

      <Link className="bento-cell" href="/free-apis">
        <span className="bento-icon"><Wallet aria-hidden="true" /></span>
        <span className="eyebrow">Free APIs</span>
        <strong>{freeProviders} providers, {freeTiers} verified free</strong>
        <p>Every free way to run a model, checked against official docs — trials and paid labelled honestly.</p>
        <span className="bento-cta">Compare free tiers <ArrowUpRight aria-hidden="true" /></span>
      </Link>

      <Link className="bento-cell" href="/video-skills">
        <span className="bento-icon"><Clapperboard aria-hidden="true" /></span>
        <span className="eyebrow">Video Skills</span>
        <strong>{videoSkills} skills · {videoStars}★</strong>
        <p>Motion graphics, editing, Shorts and AI video prompts — teach your agent to make video.</p>
        <span className="bento-cta">Browse video skills <ArrowUpRight aria-hidden="true" /></span>
      </Link>

      <Link className="bento-cell" href="/stacks">
        <span className="bento-icon"><Layers aria-hidden="true" /></span>
        <span className="eyebrow">Stack Builder</span>
        <strong>Build your tool stack</strong>
        <p>Pick MCP servers and skills, get one install config for your editor.</p>
        <span className="bento-cta">Build a stack <ArrowUpRight aria-hidden="true" /></span>
      </Link>

      <Link className="bento-cell" href="/converter">
        <span className="bento-icon"><Repeat2 aria-hidden="true" /></span>
        <span className="eyebrow">Skill Converter</span>
        <strong>Convert between tools</strong>
        <p>Move a skill between Claude Code, Codex, Cursor and friends without rewriting it.</p>
        <span className="bento-cta">Convert a skill <ArrowUpRight aria-hidden="true" /></span>
      </Link>

      <Link className="bento-cell bento-wide" href="/mcp-server">
        <span className="bento-icon"><PlugZap aria-hidden="true" /></span>
        <span className="eyebrow">AgentStack MCP server</span>
        <strong>Search {catalogCount.toLocaleString("en-US")} tools from inside your agent</strong>
        <p>7 tools over stdio — search listings, get install configs, run security checks, build stacks, convert skills.</p>
        <span className="bento-cta">Explore the MCP server <ArrowUpRight aria-hidden="true" /></span>
      </Link>

      <Link className="bento-cell" href="/browse">
        <span className="bento-icon"><Blocks aria-hidden="true" /></span>
        <span className="eyebrow">The index</span>
        <strong>{catalogCount.toLocaleString("en-US")} listings</strong>
        <p>MCP servers, Agent Skills and Claude Code plugins — official and 100+ star, scored.</p>
        <span className="bento-cta">Explore the directory <ArrowUpRight aria-hidden="true" /></span>
      </Link>
    </div>
  );
}
