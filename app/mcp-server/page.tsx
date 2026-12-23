import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getListing, toolLabels, type ToolId } from "@/data/listings";
import { translateInstall } from "@/lib/translator";

export const metadata: Metadata = pageMetadata({
  title: "AgentStack MCP Server",
  description: "Install the AgentStack MCP server and use its catalog, stack, converter, and security-checking tools from your AI coding tool.",
  path: "/mcp-server",
});

const toolDescriptions = [
  ["search_listings", "Search the full catalog by query, listing type, category, target tool, and minimum trust score."],
  ["get_listing", "Read complete listing details, including permissions, compatibility, and source."],
  ["get_install_config", "Generate the exact install config for Copilot, Cursor, Claude Code, Codex, or Windsurf."],
  ["check_skill_security", "Analyze SKILL.md text and return its score, grade, verdict, and findings."],
  ["check_repo_skill", "Fetch a public GitHub repository's skill and referenced scripts, then analyze them together."],
  ["build_stack", "Merge selected listing install configurations for one target tool."],
  ["convert_skill", "Apply the rule-based frontmatter and path conversion between supported tools."],
] as const;

export default function McpServerPage() {
  const listing = getListing("agentstack");
  if (!listing) throw new Error("The AgentStack MCP server must be present in the catalog.");

  return <main className="page-wrap">
    <header className="page-head">
      <p className="eyebrow">Use the catalog from your agent</p>
      <h1>AgentStack MCP server</h1>
      <p>One local stdio server exposes the same catalog, install translator, converter, stack builder, and static security analyzer used by this site.</p>
    </header>
    <section className="panel mcp-install-panel">
      <p className="eyebrow">Install · stdio</p>
      <h2>Connect your tool</h2>
      <p className="stack-note">The configs below are generated from the AgentStack listing with the shared install translator. Use the local package path before publication; the generated npm command becomes available after publishing the package.</p>
      <div className="tool-picker mcp-install-tabs">
        {(Object.keys(toolLabels) as ToolId[]).map((tool) => {
          const output = translateInstall(listing, tool);
          return <details className="mcp-install-config" key={tool} open={tool === "copilot"}>
            <summary>{toolLabels[tool]} · <code>{output.filename}</code></summary>
            <p className="stack-note">{output.instructions}</p>
            <pre className="code-block"><code>{output.content}</code></pre>
          </details>;
        })}
      </div>
      <p className="stack-note">Build and run locally from the project root: <code>npm --prefix mcp-server install</code>, then configure the generated command and arguments from that package's README.</p>
    </section>
    <section className="panel mcp-tools-panel">
      <p className="eyebrow">Available tools</p>
      <h2>Seven tools, wired to real catalog data</h2>
      <div className="mcp-doc-tool-list">
        {toolDescriptions.map(([name, description]) => <article key={name}><code>{name}</code><p>{description}</p></article>)}
      </div>
      <p className="stack-note">The server uses the official Model Context Protocol TypeScript SDK over stdio. Security checks run locally with deterministic TypeScript rules; no LLM key or hosted database is required.</p>
    </section>
  </main>;
}
