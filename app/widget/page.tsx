import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import BookmarkletLink from "@/components/bookmarklet-link";
import CopyCode from "@/components/copy-code";

export const metadata: Metadata = pageMetadata({
  title: "SKILL.md Checker Widget & Bookmarklet",
  description: "Embed the AgentStack SKILL.md security checker or scan a GitHub skill repository from your bookmarks bar.",
  path: "/widget",
});

const iframeSnippet = `<iframe
  src="https://agent-stack-orpin.vercel.app/widget/embed"
  title="AgentStack Skill Security Checker"
  width="100%"
  height="480"
  loading="lazy"
  referrerpolicy="no-referrer"
  style="border:0;border-radius:8px"
></iframe>`;

const standaloneSnippet = `<div data-agentstack-widget data-api-base="https://agent-stack-orpin.vercel.app"></div>
<script src="https://agent-stack-orpin.vercel.app/widget.js" defer></script>`;

export default function WidgetPage() {
  return <main className="page-wrap">
    <header className="page-head">
      <p className="eyebrow">Share the security check</p>
      <h1>Checker widget</h1>
      <p>Let readers paste a SKILL.md and see its score without leaving your documentation.</p>
    </header>
    <section className="widget-preview panel">
      <div><span className="status-dot" /> LIVE WIDGET PREVIEW</div>
      <iframe src="/widget/embed" title="AgentStack Skill Security Checker preview" loading="lazy" />
    </section>
    <div className="widget-options">
      <section className="panel widget-option">
        <p className="eyebrow">Option 01 · Isolated embed</p>
        <h2>Copy the iframe</h2>
        <p>Best for sites that allow embedded content. The widget is served from AgentStack and calls the public checker API.</p>
        <pre className="code-block">{iframeSnippet}</pre>
        <CopyCode value={iframeSnippet} label="Copy iframe snippet" />
      </section>
      <section className="panel widget-option">
        <p className="eyebrow">Option 02 · Lightweight script</p>
        <h2>Copy the standalone embed</h2>
        <p>One small dependency-free script. It renders in a Shadow DOM and uses text-only DOM updates.</p>
        <pre className="code-block">{standaloneSnippet}</pre>
        <CopyCode value={standaloneSnippet} label="Copy script snippet" />
      </section>
    </div>
    <section className="panel bookmarklet-panel">
      <p className="eyebrow">One-click repository scan</p>
      <h2>Bookmarklet</h2>
      <p>Drag the button to your bookmarks bar, then click it on any public GitHub repository page to open the checker with that repository pre-filled.</p>
      <BookmarkletLink />
      <p className="small-note">The bookmarklet passes the repository URL to AgentStack. Repository content is fetched by the checker through the GitHub API.</p>
    </section>
  </main>;
}
