"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, LoaderCircle } from "lucide-react";

export interface PipelineExample {
  slug: string;
  name: string;
  meta: string;
  trustScore: number;
  iconUrl: string;
}

const SCAN_CHECKS = ["Secrets & credentials", "Prompt injection", "Unsafe shell / network calls", "Dependencies & permissions"];
const INSTALL_BAR = 70;
const CYCLE_MS = 3000;

function Avatar({ example, size = 28 }: { example: PipelineExample; size?: number }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <span className="listing-icon listing-icon-fallback" style={{ width: size, height: size }} aria-hidden="true">
      {example.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 1).toUpperCase() || "?"}
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element -- remote owner avatars
        <img className="listing-icon-img" src={example.iconUrl} alt="" width={size} height={size} loading="lazy" style={{ opacity: loaded ? 1 : 0 }} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
      )}
    </span>
  );
}

/**
 * How AgentStack works: Index queue -> Scan -> Scored verdicts.
 * Real listings + real trust scores passed from the server. The install bar
 * is an example checker threshold, not a catalog rejection rule.
 */
export function LandingPipeline({ queue, examples }: { queue: PipelineExample[]; examples: PipelineExample[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused || reduced || examples.length < 2) return;
    timer.current = setInterval(() => setActive((value) => (value + 1) % examples.length), CYCLE_MS);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [paused, reduced, examples.length]);

  const current = examples[active];
  const scored = [...examples].sort((a, b) => b.trustScore - a.trustScore);
  const firstBelowBar = scored.findIndex((example) => example.trustScore < INSTALL_BAR);

  return (
    <div
      className="pipe"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <section className="panel pipe-stage" aria-label="Stage 1: index queue">
        <p className="eyebrow">01 · Index</p>
        <h3>Official + 100★ repos arrive</h3>
        <ul className="pipe-list">
          {queue.map((item) => (
            <li key={item.slug} className={item.slug === current.slug ? "pipe-row is-active" : "pipe-row"}>
              <Avatar example={item} size={26} />
              <span className="pipe-row-copy"><strong>{item.name}</strong><small>{item.meta}</small></span>
              <span className="pipe-row-tag">{item.slug === current.slug ? "scanning" : "queued"}</span>
            </li>
          ))}
        </ul>
        <p className="rank-note">From the Official MCP Registry and GitHub — nothing hand-waved in.</p>
      </section>

      <div className="pipe-connector" aria-hidden="true"><span className="pipe-line"><span className="pipe-beam" /></span></div>

      <section className="panel pipe-stage" aria-label="Stage 2: security scan">
        <p className="eyebrow">02 · Scan</p>
        <h3>Checked before you install</h3>
        <div className="pipe-scan-head" key={current.slug}>
          <Avatar example={current} size={34} />
          <span className="pipe-row-copy"><strong>{current.name}</strong><small>{current.meta}</small></span>
        </div>
        <div className="pipe-progress" role="presentation">
          <span key={`${current.slug}-${active}`} className={reduced || paused ? "pipe-progress-fill is-done" : "pipe-progress-fill"} />
        </div>
        <ul className="pipe-checks">
          {SCAN_CHECKS.map((check, index) => (
            <li key={check} className="pipe-check" style={reduced ? undefined : { animationDelay: `${0.35 + index * 0.55}s` }}>
              <Check aria-hidden="true" /> {check}
            </li>
          ))}
        </ul>
        <div className="pipe-verdict" key={`verdict-${current.slug}`}>
          <span>Trust score</span>
          <strong className={current.trustScore >= INSTALL_BAR ? "pipe-score is-pass" : "pipe-score is-low"}>{current.trustScore}<small> / 100</small></strong>
          <span>{current.trustScore >= INSTALL_BAR ? "clears the example bar" : "below the example bar"}</span>
        </div>
        <p className="rank-note"><LoaderCircle className="pipe-spin" aria-hidden="true" /> Same rule-based checker you can run on any SKILL.md — in your browser.</p>
      </section>

      <div className="pipe-connector" aria-hidden="true"><span className="pipe-line"><span className="pipe-beam pipe-beam-delay" /></span></div>

      <section className="panel pipe-stage" aria-label="Stage 3: scored verdicts">
        <p className="eyebrow">03 · Scored</p>
        <h3>Trust score on every listing</h3>
        <ul className="pipe-list">
          {scored.map((item, index) => (
            <li key={item.slug} className="pipe-scored-wrap">
              {index === firstBelowBar && firstBelowBar > 0 && (
                <div className="pipe-bar"><span>example install bar · {INSTALL_BAR}</span></div>
              )}
              <div className={item.slug === current.slug ? "pipe-row is-active" : "pipe-row"}>
                <Avatar example={item} size={26} />
                <span className="pipe-row-copy">
                  <Link href={`/listing/${item.slug}`}>{item.name}</Link>
                  <small>{item.trustScore >= INSTALL_BAR ? "clears the bar" : "below the bar — still listed, labelled"}</small>
                </span>
                <strong className={item.trustScore >= INSTALL_BAR ? "pipe-score is-pass" : "pipe-score is-low"}>
                  {item.trustScore}<small> / 100</small>
                </strong>
              </div>
            </li>
          ))}
        </ul>
        <p className="rank-note">Real scores from the catalog. The bar is your call — low scores stay listed and labelled, never hidden.</p>
      </section>
    </div>
  );
}
