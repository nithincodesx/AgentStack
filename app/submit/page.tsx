"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download, ExternalLink } from "lucide-react";
import { categories, toolLabels, typeLabels, type ListingType, type ToolId } from "@/lib/listing-types";

function slugify(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function SubmitPage() {
  const [name, setName] = useState("");
  const [type, setType] = useState<ListingType>("mcp");
  const [repoUrl, setRepoUrl] = useState("");
  const [category, setCategory] = useState<string>(categories[0]);
  const [tools, setTools] = useState<ToolId[]>(["copilot"]);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const parsedRepo = useMemo(() => {
    try {
      const url = new URL(repoUrl);
      if (url.hostname !== "github.com") return null;
      const parts = url.pathname.split("/").filter(Boolean);
      return parts.length >= 2 ? { owner: parts[0], repo: parts[1].replace(/\.git$/, "") } : null;
    } catch {
      return null;
    }
  }, [repoUrl]);

  const entry = useMemo(() => ({
    id: `${type}-${slugify(name)}`,
    slug: slugify(name),
    name: name.trim(),
    type,
    category,
    githubUrl: repoUrl.trim(),
    compatibleTools: tools,
    description: "",
    tags: [],
    author: parsedRepo?.owner ?? "",
    stars: 0,
    toolsExposed: [],
    requiredEnvVars: [],
    permissions: [],
    install: { repoUrl: repoUrl.trim() },
    trustScore: 0,
    lastTested: "",
    verified: false,
  }), [category, name, parsedRepo, repoUrl, tools, type]);
  const json = JSON.stringify(entry, null, 2);
  const issueBody = `## Listing submission\n\n**Name:** ${name.trim()}\n**Type:** ${typeLabels[type]}\n**Repository:** ${repoUrl.trim()}\n**Category:** ${category}\n**Compatible tools:** ${tools.map((tool) => toolLabels[tool]).join(", ")}\n\n### Typed JSON entry\n\n\`\`\`json\n${json}\n\`\`\`\n\nPlease verify the source, install steps, permissions, and trust score before publishing.`;
  const issueUrl = parsedRepo ? `https://github.com/${encodeURIComponent(parsedRepo.owner)}/${encodeURIComponent(parsedRepo.repo)}/issues/new?${new URLSearchParams({ title: `AgentStack listing: ${name.trim()}`, body: issueBody }).toString()}` : "";

  function toggleTool(tool: ToolId) {
    setTools((current) => current.includes(tool) ? current.filter((value) => value !== tool) : [...current, tool]);
  }
  function validateAndGenerate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 3) { setError("Enter a name with at least three characters."); return; }
    if (!parsedRepo) { setError("Enter a valid public GitHub repository URL, such as https://github.com/owner/repo."); return; }
    if (tools.length === 0) { setError("Select at least one compatible tool."); return; }
    setError("");
    setSubmitted(true);
  }
  async function copyIssue() {
    try {
      await navigator.clipboard.writeText(issueBody);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (copyError) {
      console.error("Could not copy issue draft", copyError);
      setError("Clipboard access was denied. Download the JSON entry instead.");
    }
  }
  function downloadEntry() {
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${entry.slug || "agentstack-listing"}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-wrap">
      <header className="page-head"><span className="eyebrow">Contribute / suggest a listing</span><h1>Good tools belong here.</h1><p>Submit a public GitHub project. We’ll generate a typed JSON entry and an issue draft you can review before opening.</p></header>
      <div className="form-layout">
        <form className="panel" onSubmit={validateAndGenerate} noValidate>
          <div className="form-grid">
            <div className="form-field"><label htmlFor="tool-name">Name</label><input className="field" id="tool-name" required minLength={3} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. GitHub MCP" /></div>
            <div className="form-field"><label htmlFor="tool-type">Type</label><select className="select" id="tool-type" value={type} onChange={(event) => setType(event.target.value as ListingType)}><option value="mcp">MCP server</option><option value="skill">Agent skill (SKILL.md)</option><option value="plugin">Claude Code plugin</option></select></div>
            <div className="form-field full"><label htmlFor="repo-url">Public GitHub repository URL</label><input className="field" type="url" id="repo-url" required value={repoUrl} onChange={(event) => setRepoUrl(event.target.value)} placeholder="https://github.com/owner/repository" /><small>Only public github.com repositories are accepted.</small></div>
            <div className="form-field full"><label htmlFor="category">Category</label><select className="select" id="category" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
            <div className="form-field full"><label>Compatible tools</label><div className="check-options">{(Object.keys(toolLabels) as ToolId[]).map((tool) => <label className="check-option" key={tool}><input type="checkbox" checked={tools.includes(tool)} onChange={() => toggleTool(tool)} />{toolLabels[tool]}</label>)}</div></div>
          </div>
          {error && <div className="error-box" role="alert">{error}</div>}
          <div className="report-actions"><button className="button button-primary" type="submit">Generate submission</button></div>
        </form>
        <aside className="panel"><h2>Before it goes live</h2><p className="stack-note">Submissions create a draft only. A maintainer should verify the source, installation, requested permissions, and real tool compatibility.</p><div className="check-list"><span>✓ Public GitHub source required</span><span>✓ No secrets or credentials requested</span><span>✓ Verification is not implied by submission</span></div></aside>
      </div>
      {submitted && <section className="panel" style={{ marginTop: 20 }}>
        <div className="success-box"><Check size={15} style={{ verticalAlign: "middle" }} /> Submission draft generated. Review the JSON and issue details before you share them.</div>
        <div className="report-grid">
          <div><h2>Typed listing entry</h2><pre className="code-block" style={{ maxHeight: 350 }}>{json}</pre></div>
          <div><h2>Issue draft</h2><pre className="issue-preview">{issueBody}</pre><div className="report-actions"><button type="button" className="button button-small" onClick={copyIssue}><Copy aria-hidden="true" />{copied ? "Copied" : "Copy issue draft"}</button><button type="button" className="button button-small" onClick={downloadEntry}><Download aria-hidden="true" />Download JSON</button>{issueUrl && <a className="button button-small" href={issueUrl} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" />Open issue on source repo</a>}</div></div>
        </div>
      </section>}
    </div>
  );
}
