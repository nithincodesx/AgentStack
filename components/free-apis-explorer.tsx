"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Copy, LayoutGrid, Rows3, Search } from "lucide-react";
import {
  freeApiProviders,
  freeApiStats,
  freeTierScore,
  localRuntimes,
  providerCta,
  type FreeApiProvider,
} from "@/data/free-apis";

type View = "table" | "cards";
type Filter = "all" | "no-card" | "no-signup" | "1m" | "trial" | "not-free" | "local";
type Sort = "score" | "context" | "models" | "name";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "no-card", label: "No card" },
  { id: "no-signup", label: "No signup" },
  { id: "1m", label: "1M context" },
  { id: "trial", label: "Trial credit" },
  { id: "not-free", label: "Not free" },
  { id: "local", label: "Local" },
];

export function ProviderIcon({ provider, size = 40 }: { provider: { name: string; icon: string }; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="fa-icon fa-icon-fallback" style={{ width: size, height: size }} aria-hidden="true">
        {provider.name.slice(0, 2)}
      </span>
    );
  }
  return (
    <span className="fa-icon" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={provider.icon} alt="" width={size - 10} height={size - 10} loading="lazy" onError={() => setFailed(true)} />
    </span>
  );
}

function SignupBadge({ signup }: { signup: FreeApiProvider["signup"] }) {
  return <span className={`fa-signup fa-signup-${signup}`}>{signup}</span>;
}

export function KindBadge({ kind }: { kind: FreeApiProvider["kind"] }) {
  if (kind === "trial") return <span className="fa-kind-trial">trial credit</span>;
  if (kind === "paid") return <span className="fa-kind-paid">no free tier</span>;
  if (kind === "unverified") return <span className="fa-kind-unverified">free tier unconfirmed</span>;
  return null;
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button type="button" className="fa-copy" onClick={copy} aria-label={label}>
      <Copy aria-hidden="true" size={12} /> {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function FreeApisExplorer() {
  const [view, setView] = useState<View>("table");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("score");

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("view");
    const saved = window.localStorage.getItem("agentstack-free-apis-view");
    if (fromUrl === "table" || fromUrl === "cards") setView(fromUrl);
    else if (saved === "table" || saved === "cards") setView(saved);
  }, []);

  function chooseView(next: View) {
    setView(next);
    window.localStorage.setItem("agentstack-free-apis-view", next);
  }

  const topSlug = useMemo(
    () => freeApiProviders.filter((p) => p.kind === "free").sort((a, b) => freeTierScore(b) - freeTierScore(a))[0]?.slug,
    [],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = freeApiProviders.filter((p) => {
      const notFree = p.kind === "paid" || p.kind === "unverified";
      if (filter === "not-free" && !notFree) return false;
      if (filter === "no-card" && (notFree || (p.signup !== "none" && p.signup !== "email" && p.signup !== "phone"))) return false;
      if (filter === "trial" && p.kind !== "trial") return false;
      if (filter === "no-signup" && (p.kind !== "free" || p.signup !== "none")) return false;
      if (filter === "1m" && (notFree || p.contextTokens < 1_000_000)) return false;
      if (filter === "local") return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.models.some((m) => m.toLowerCase().includes(q))
      );
    });
    const by: Record<Sort, (a: FreeApiProvider, b: FreeApiProvider) => number> = {
      score: (a, b) => freeTierScore(b) - freeTierScore(a),
      context: (a, b) => b.contextTokens - a.contextTokens,
      models: (a, b) => b.modelCount - a.modelCount,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return rows.sort(by[sort]);
  }, [query, filter, sort]);

  const showProviders = filter !== "local";

  return (
    <>
      <section className="fa-stats" aria-label="Free API statistics">
        <div className="fa-stat"><div className="stat-value">{freeApiStats.providers}</div><div className="stat-label">providers listed: {freeApiStats.freeTiers} free + {freeApiStats.trials} trials + {freeApiStats.notFree} not free</div></div>
        <div className="fa-stat"><div className="stat-value">{freeApiStats.freeModels}</div><div className="stat-label">models indexed</div></div>
        <div className="fa-stat"><div className="stat-value">{freeApiStats.noCard}</div><div className="stat-label">need no credit card</div></div>
        <div className="fa-stat"><div className="stat-value">{freeApiStats.localRuntimes}</div><div className="stat-label">local runtimes, no account</div></div>
      </section>

      <div className="fa-toolbar">
        <label className="search-box fa-search">
          <Search aria-hidden="true" />
          <input
            aria-label="Search providers or models"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search providers or models…"
          />
        </label>
        <div className="fa-chips" role="group" aria-label="Filters">
          {filters.map((f) => (
            <button key={f.id} type="button" className={`chip${filter === f.id ? " active" : ""}`} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <label className="fa-sort">
          <span>Sort</span>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort providers">
            <option value="score">Free-tier score</option>
            <option value="context">Context window</option>
            <option value="models">Model count</option>
            <option value="name">Name</option>
          </select>
        </label>
        <div className="fa-toggle" role="group" aria-label="View toggle">
          <button type="button" className={view === "table" ? "active" : ""} onClick={() => chooseView("table")} aria-pressed={view === "table"}>
            <Rows3 aria-hidden="true" size={14} /> Table
          </button>
          <button type="button" className={view === "cards" ? "active" : ""} onClick={() => chooseView("cards")} aria-pressed={view === "cards"}>
            <LayoutGrid aria-hidden="true" size={14} /> Cards
          </button>
        </div>
      </div>

      {showProviders && (
        <>
          <p className="results-label">{visible.length} of {freeApiStats.providers} providers</p>
          {visible.length === 0 ? (
            <div className="empty-state"><h2>No providers match</h2><p>Try a different search or filter.</p></div>
          ) : view === "table" ? (
            <div className="fa-table" role="table" aria-label="Free API providers">
              <div className="fa-row fa-head" role="row">
                <span>Provider</span><span>Free tier / status</span><span>Context</span><span>Models</span><span>Signup</span><span>Score</span><span />
              </div>
              {visible.map((p) => (
                <div className="fa-row" role="row" key={p.slug}>
                  <span className="fa-provider">
                    <ProviderIcon provider={p} />
                    <span>
                      <Link href={`/free-apis/${p.slug}`} className="fa-provider-name">{p.name}</Link>
                      <small>{p.tagline}</small>
                    </span>
                  </span>
                  <span className="fa-tier"><strong>{p.freeTier}</strong><small>{p.rateLimits}</small></span>
                  <span className="fa-mono">{p.contextWindow}</span>
                  <span className="fa-mono">{p.modelCount}</span>
                  <span className="fa-badges"><SignupBadge signup={p.signup} /><KindBadge kind={p.kind} /></span>
                  <span className="fa-score">{p.kind === "paid" || p.kind === "unverified" ? "—" : freeTierScore(p)}</span>
                  <span className="fa-actions">
                    <a className="button button-primary button-small" href={p.getKeyUrl} target="_blank" rel="noreferrer">
                      {providerCta(p.kind)} <ArrowUpRight aria-hidden="true" size={13} />
                    </a>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="fa-cards">
              {visible.map((p) => (
                <article className={`fa-card${p.slug === topSlug ? " fa-card-top" : ""}`} key={p.slug}>
                  {p.slug === topSlug && <span className="fa-top-pick">TOP PICK</span>}
                  <div className="fa-card-head">
                    <ProviderIcon provider={p} />
                    <span>
                      <Link href={`/free-apis/${p.slug}`} className="fa-provider-name">{p.name}</Link>
                      <small>{p.tagline}</small>
                    </span>
                  </div>
                  <div className="fa-card-tier">{p.freeTier}</div>
                  <p className="fa-card-note">{p.rateLimits}</p>
                  <div className="fa-meter">
                    <span>FREE-TIER SCORE</span>
                    <strong>{p.kind === "paid" || p.kind === "unverified" ? "—" : freeTierScore(p)}</strong>
                    <i><b style={{ width: `${freeTierScore(p)}%` }} /></i>
                  </div>
                  <div className="fa-card-meta">
                    <span className="chip">{p.contextWindow} context</span>
                    <span className="chip">{p.modelCount} models</span>
                    <SignupBadge signup={p.signup} />
                    <KindBadge kind={p.kind} />
                    <a className="button button-primary button-small" href={p.getKeyUrl} target="_blank" rel="noreferrer">
                      {providerCta(p.kind)} <ArrowUpRight aria-hidden="true" size={13} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
          <p className="fa-score-note">
            Free-tier score = limits (45, log-scaled free requests/day; trial credits score half — they run out,
            free tiers recur) + context window (20) + signup friction (15: none &gt; email &gt; phone &gt; card) +
            model count (20). Providers labelled no free tier or free tier unconfirmed get no score
            and sort last. Every limit here was checked against the provider&apos;s official pricing/docs
            on 2026-12-20; limits change often — confirm before you build on a number.
          </p>
        </>
      )}

      <section className="section" id="local-runtimes">
        <div className="section-heading">
          <div>
            <span className="eyebrow">No quota, no key</span>
            <h2>{showProviders ? "Or run it on your own machine" : "Run it locally — no account at all"}</h2>
            <p>Nothing leaves the laptop. Free forever, if the model fits.</p>
          </div>
        </div>
        <div className="fa-runtimes">
          {localRuntimes.map((r) => (
            <article className="fa-runtime" key={r.slug}>
              <div className="fa-card-head">
                <ProviderIcon provider={r} size={36} />
                <span>
                  <a href={r.downloadUrl} target="_blank" rel="noreferrer" className="fa-provider-name">{r.name}</a>
                  <small>{r.type}</small>
                </span>
              </div>
              <p>{r.tagline}</p>
              <div className="fa-baseurl">
                <code>{r.baseUrl}</code>
                <CopyButton value={`http://${r.baseUrl}`} label={`Copy ${r.name} base URL`} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
