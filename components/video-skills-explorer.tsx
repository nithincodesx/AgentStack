"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, LayoutGrid, Rows3, Search, Star } from "lucide-react";
import {
  formatStars,
  videoSkillCategories,
  videoSkills,
  videoSkillStats,
  type VideoSkill,
  type VideoSkillCategory,
} from "@/data/video-skills";

type View = "table" | "cards";
type Sort = "stars" | "name";

export function SkillIcon({ skill, size = 40 }: { skill: { name: string; icon: string }; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="fa-icon fa-icon-fallback" style={{ width: size, height: size }} aria-hidden="true">
        {skill.name.slice(0, 2)}
      </span>
    );
  }
  return (
    <span className="fa-icon" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={skill.icon} alt="" width={size - 6} height={size - 6} loading="lazy" onError={() => setFailed(true)} />
    </span>
  );
}

function WorksWithBadges({ skill }: { skill: VideoSkill }) {
  return (
    <>
      {skill.worksWith.map((w) => (
        <span key={w} className="fa-signup fa-signup-email">{w}</span>
      ))}
    </>
  );
}

export default function VideoSkillsExplorer() {
  // Cards default: video skills are visual, the grid sells them better.
  const [view, setView] = useState<View>("cards");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<VideoSkillCategory | "all">("all");
  const [sort, setSort] = useState<Sort>("stars");

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("view");
    const saved = window.localStorage.getItem("agentstack-video-skills-view");
    if (fromUrl === "table" || fromUrl === "cards") setView(fromUrl);
    else if (saved === "table" || saved === "cards") setView(saved);
  }, []);

  function chooseView(next: View) {
    setView(next);
    window.localStorage.setItem("agentstack-video-skills-view", next);
  }

  const topSlug = useMemo(
    () => [...videoSkills].sort((a, b) => b.stars - a.stars)[0]?.slug,
    [],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = videoSkills.filter((s) => {
      if (category !== "all" && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.repo.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.stack.some((t) => t.toLowerCase().includes(q)) ||
        s.worksWith.some((w) => w.toLowerCase().includes(q))
      );
    });
    return rows.sort((a, b) => (sort === "stars" ? b.stars - a.stars : a.name.localeCompare(b.name)));
  }, [query, category, sort]);

  return (
    <>
      <section className="fa-stats" aria-label="Video skills statistics">
        <div className="fa-stat"><div className="stat-value">{videoSkillStats.skills}</div><div className="stat-label">video skills indexed</div></div>
        <div className="fa-stat"><div className="stat-value">{formatStars(videoSkillStats.totalStars)}</div><div className="stat-label">combined GitHub stars</div></div>
        <div className="fa-stat"><div className="stat-value">{videoSkillStats.categories}</div><div className="stat-label">categories, editing to prompts</div></div>
        <div className="fa-stat"><div className="stat-value">{videoSkillStats.codexReady}</div><div className="stat-label">also work with Codex</div></div>
      </section>

      <div className="fa-toolbar">
        <label className="search-box fa-search">
          <Search aria-hidden="true" />
          <input
            aria-label="Search video skills"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills, repos, stacks…"
          />
        </label>
        <label className="fa-sort">
          <span>Sort</span>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort video skills">
            <option value="stars">GitHub stars</option>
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

      <div className="fa-chips vs-chips" role="group" aria-label="Category filters">
        <button type="button" className={`chip${category === "all" ? " active" : ""}`} onClick={() => setCategory("all")}>
          All
        </button>
        {videoSkillCategories.map((c) => (
          <button key={c} type="button" className={`chip${category === c ? " active" : ""}`} onClick={() => setCategory(c)}>
            {c}
            <span className="chip-count">{videoSkills.filter((s) => s.category === c).length}</span>
          </button>
        ))}
      </div>

      <p className="results-label">{visible.length} of {videoSkillStats.skills} video skills</p>
      {visible.length === 0 ? (
        <div className="empty-state"><h2>No skills match</h2><p>Try a different search or category.</p></div>
      ) : view === "table" ? (
        <div className="fa-table" role="table" aria-label="Video skills">
          <div className="fa-row vs-row fa-head" role="row">
            <span>Skill</span><span>What it does</span><span>Category</span><span>Stars</span><span>Forks</span><span />
          </div>
          {visible.map((s) => (
            <div className="fa-row vs-row" role="row" key={s.slug}>
              <span className="fa-provider">
                <SkillIcon skill={s} />
                <span>
                  <Link href={`/video-skills/${s.slug}`} className="fa-provider-name">{s.name}</Link>
                  <small>{s.repo}</small>
                </span>
              </span>
              <span className="fa-tier"><small className="vs-desc">{s.description}</small></span>
              <span><span className="fa-signup fa-signup-phone">{s.category}</span></span>
              <span className="fa-score">★ {formatStars(s.stars)}</span>
              <span className="fa-mono">{formatStars(s.forks)}</span>
              <span className="fa-actions">
                <a className="button button-primary button-small" href={s.repoUrl} target="_blank" rel="noreferrer">
                  View repo <ArrowUpRight aria-hidden="true" size={13} />
                </a>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="fa-cards">
          {visible.map((s) => (
            <article className={`fa-card${s.slug === topSlug ? " fa-card-top" : ""}`} key={s.slug}>
              {s.slug === topSlug && <span className="fa-top-pick">MOST STARRED</span>}
              <div className="fa-card-head">
                <SkillIcon skill={s} />
                <span>
                  <Link href={`/video-skills/${s.slug}`} className="fa-provider-name">{s.name}</Link>
                  <small>{s.repo}</small>
                </span>
              </div>
              <p className="fa-card-note vs-card-desc">{s.description}</p>
              <div className="fa-card-meta">
                <span className="chip">{s.category}</span>
                {s.skillCount ? <span className="chip">{s.skillCount} skills/tools</span> : null}
                {s.stack.slice(0, 3).map((t) => <span key={t} className="chip">{t}</span>)}
              </div>
              <div className="fa-card-meta">
                <WorksWithBadges skill={s} />
              </div>
              <div className="fa-card-meta vs-card-foot">
                <span className="fa-mono"><Star aria-hidden="true" size={12} /> {formatStars(s.stars)} · {formatStars(s.forks)} forks</span>
                <a className="button button-primary button-small" href={s.repoUrl} target="_blank" rel="noreferrer">
                  View repo <ArrowUpRight aria-hidden="true" size={13} />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="fa-score-note">
        Curated from GitHub on 2026-12-20, sorted by stars. A skill is code your agent runs — run it through the{" "}
        <Link href="/checker" className="text-link">AgentStack checker</Link> before installing anything.
      </p>
    </>
  );
}
