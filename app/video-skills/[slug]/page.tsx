import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ShieldAlert } from "lucide-react";
import CopyCode from "@/components/copy-code";
import { SkillIcon } from "@/components/video-skills-explorer";
import { formatStars, getVideoSkill, videoSkills } from "@/data/video-skills";

export function generateStaticParams() {
  return videoSkills.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const skill = getVideoSkill(slug);
  if (!skill) return {};
  return pageMetadata({
    title: `${skill.name} — video skill`,
    description: `${skill.description} ${formatStars(skill.stars)} GitHub stars. Works with ${skill.worksWith.join(", ") || "coding agents"}.`,
    path: `/video-skills/${skill.slug}`,
  });
}

export default async function VideoSkillDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const skill = getVideoSkill(slug);
  if (!skill) notFound();

  const cloneCmd = `git clone ${skill.repoUrl}.git`;
  const related = videoSkills
    .filter((s) => s.category === skill.category && s.slug !== skill.slug)
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 3);

  return (
    <div className="page-wrap">
      <section className="detail-hero">
        <div className="breadcrumbs">
          <Link href="/video-skills"><ArrowLeft aria-hidden="true" size={13} /> Video Skills</Link>
          <span aria-hidden="true">/</span>
          <span>{skill.name}</span>
        </div>
        <div className="detail-title-row">
          <div>
            <div className="fa-detail-head">
              <SkillIcon skill={skill} size={52} />
              <span className="eyebrow">{skill.category} · {skill.repo}</span>
            </div>
            <h1>{skill.name}</h1>
            <p>{skill.description}</p>
            <div className="hero-actions">
              <a className="button button-primary" href={skill.repoUrl} target="_blank" rel="noreferrer">
                View repo <ArrowUpRight aria-hidden="true" size={14} />
              </a>
              <Link className="button" href="/checker">
                <ShieldAlert aria-hidden="true" size={14} /> Check it first
              </Link>
            </div>
          </div>
          <div className="detail-score">
            <strong>★ {formatStars(skill.stars)}</strong>
            <span>GitHub stars · {formatStars(skill.forks)} forks</span>
          </div>
        </div>
      </section>

      <div className="detail-layout">
        <div>
          <section className="panel">
            <h2>Install</h2>
            <pre className="code-block">{cloneCmd}</pre>
            <CopyCode value={cloneCmd} label="Copy clone command" />
            <p className="fa-card-note">
              Generic guidance: copy the skill folder (the one containing SKILL.md) into{" "}
              <code>.claude/skills/</code> for Claude Code or <code>.codex/skills/</code> for Codex.
              Some repos ship as a plugin or MCP server instead — the repo README has the exact steps for this one.
            </p>
            <a className="text-link" href={`${skill.repoUrl}#readme`} target="_blank" rel="noreferrer">
              Exact install steps in the README <ArrowUpRight aria-hidden="true" size={13} />
            </a>
          </section>

          <section className="panel">
            <h2>Before you install</h2>
            <p className="fa-card-note">
              A skill is instructions and code your agent runs with your permissions. Run it through the
              AgentStack checker before installing — it scans the SKILL.md and scripts line by line.
            </p>
            <Link className="button" href="/checker">
              <ShieldAlert aria-hidden="true" size={14} /> Open the security checker
            </Link>
          </section>

          {related.length > 0 && (
            <section className="panel">
              <h2>More {skill.category.toLowerCase()}</h2>
              <div className="vs-related">
                {related.map((r) => (
                  <Link key={r.slug} href={`/video-skills/${r.slug}`} className="vs-related-item">
                    <SkillIcon skill={r} size={34} />
                    <span>
                      <strong>{r.name}</strong>
                      <small>★ {formatStars(r.stars)} · {r.repo}</small>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside>
          <section className="panel">
            <h3>Details</h3>
            <dl className="detail-meta">
              <div><dt>Category</dt><dd>{skill.category}</dd></div>
              <div><dt>GitHub stars</dt><dd>{skill.stars.toLocaleString("en-US")}</dd></div>
              <div><dt>Forks</dt><dd>{skill.forks.toLocaleString("en-US")}</dd></div>
              {skill.skillCount ? <div><dt>Skills / tools</dt><dd>{skill.skillCount}</dd></div> : null}
              <div><dt>Works with</dt><dd>{skill.worksWith.join(", ") || "See repo"}</dd></div>
              <div><dt>Stack</dt><dd>{skill.stack.join(", ")}</dd></div>
            </dl>
          </section>
          <section className="panel">
            <h3>Source</h3>
            <p className="fa-card-note">
              Stars and forks checked {skill.lastChecked} on GitHub. Counts move fast — the repo is the source of truth.
            </p>
            <a className="text-link" href={skill.repoUrl} target="_blank" rel="noreferrer">
              {skill.repo} <ArrowUpRight aria-hidden="true" size={13} />
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}
