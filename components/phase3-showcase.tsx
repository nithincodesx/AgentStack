const mcpTools = [
  "search_listings",
  "get_listing",
  "get_install_config",
  "check_skill_security",
  "check_repo_skill",
  "build_stack",
  "convert_skill",
];

export default function Phase3Showcase() {
  return <section className="section">
    <div className="page-wrap">
      <div className="section-heading">
        <div><p className="eyebrow">One catalog, in your workflow</p><h2>Bring AgentStack to your editor</h2></div>
        <a className="text-link" href="/mcp-server">Explore the MCP server ↗</a>
      </div>
      <div className="showcase-grid">
        <article className="panel showcase-panel">
          <div className="showcase-title"><span className="status-dot" /> MCP SERVER <span className="showcase-caption">stdio · 7 tools</span></div>
          <div className="mcp-tool-list">{mcpTools.map((tool) => <code key={tool}>{tool}</code>)}</div>
          <p>Search listings, generate exact install configs, build stacks, and run the same rule-based checker locally.</p>
        </article>
        <article className="panel showcase-panel">
          <div className="showcase-title"><span className="status-dot" /> VS CODE EXTENSION <span className="showcase-caption">local analysis</span></div>
          <div className="extension-preview">
            <div className="extension-preview-head">SKILL.md <span>AgentStack</span></div>
            <div className="extension-score"><b>88</b><span>Trust score · B</span><i>●</i></div>
            <div className="extension-problem"><span>1</span> Unpinned dependency detected</div>
            <div className="extension-status">✓ AgentStack 88 · B</div>
          </div>
          <p>Get a score in the status bar and actionable diagnostics beside the instructions you are reviewing.</p>
        </article>
      </div>
    </div>
  </section>;
}
