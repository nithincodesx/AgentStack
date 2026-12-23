import type { Metadata } from "next";
import VideoSkillsExplorer from "@/components/video-skills-explorer";
import { formatStars, videoSkillStats } from "@/data/video-skills";

export const metadata: Metadata = {
  title: "Video skills for coding agents",
  description: `${videoSkillStats.skills} video skills for Claude Code, Codex and other coding agents — motion graphics, editing, Shorts, AI video prompts — with ${formatStars(videoSkillStats.totalStars)} combined GitHub stars.`,
  alternates: { canonical: "/video-skills" },
  openGraph: { url: "/video-skills", type: "website" },
  twitter: { card: "summary_large_image" },
};

const faqs = [
  {
    q: "What is a video skill?",
    a: "A skill is a folder with a SKILL.md (plus scripts and assets) that teaches a coding agent a workflow. A video skill teaches it to edit, animate, caption or generate video — with Remotion, FFmpeg, HyperFrames, Manim or an AI video model — from a plain prompt.",
  },
  {
    q: "Do these work with Codex, or only Claude Code?",
    a: "Most are SKILL.md-format, which Claude Code, Codex, Cursor, Copilot and Gemini CLI all read. Each listing shows the agents its repo evidences; the stats row counts how many explicitly support Codex.",
  },
  {
    q: "How do I install one?",
    a: "Clone the repo, then copy the skill folder into .claude/skills/ for Claude Code or .codex/skills/ for Codex — or follow the repo README, since some ship as plugins or MCP servers instead. Every detail page has the clone command.",
  },
  {
    q: "Are these safe to install?",
    a: "A skill is code and instructions your agent will run, so treat it like any dependency: read the SKILL.md, check the scripts, and run it through the AgentStack checker before installing. Star count is a signal, not a guarantee.",
  },
];

export default function VideoSkillsPage() {
  return (
    <div className="page-wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />
      <section className="fa-hero">
        <span className="eyebrow">Video skills · curated from GitHub</span>
        <h1>Teach your agent<br />to make <span>video.</span></h1>
        <p className="hero-copy">
          {videoSkillStats.skills} skills and toolkits that let Claude Code, Codex and other coding agents
          edit, animate, caption and generate video — ranked by GitHub stars, grouped by what they make.
        </p>
      </section>

      <VideoSkillsExplorer />

      <section className="section fa-faq">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Straight answers</span>
            <h2>Questions people actually ask</h2>
          </div>
        </div>
        <div className="fa-faq-list">
          {faqs.map((f) => (
            <details key={f.q} className="fa-faq-item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
