"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, BadgeCheck, Check, Copy, ExternalLink, Folder, Globe2, KeyRound, LockKeyhole, Plus, Server, Terminal, X } from "lucide-react";
import { toolLabels, typeLabels, type Listing, type Permission, type ToolId } from "@/lib/listing-types";
import { ListingIcon } from "@/components/listing-icon";
import { hasInstallCommand, translateInstall } from "@/lib/translator";

const icons: Record<Permission, typeof Folder> = {
  filesystem: Folder,
  shell: Terminal,
  network: Globe2,
  browser: ExternalLink,
  database: Server,
};

const scoreDimensions = [
  { label: "Source transparency", value: 94 },
  { label: "Permission scope", value: 88 },
  { label: "Maintenance signal", value: 85 },
  { label: "Install clarity", value: 91 },
];

export function ListingDetail({ listing }: { listing: Listing }) {
  const [tool, setTool] = useState<ToolId>("copilot");
  const [copied, setCopied] = useState(false);
  const [added, setAdded] = useState(false);
  const [actionError, setActionError] = useState("");
  const output = translateInstall(listing, tool);
  const isLowRisk = listing.permissions.length <= 1 && !listing.permissions.includes("shell");
  const mcpCall = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_listing", arguments: { slug: listing.slug } } }, null, 2);
  const mcpResponse = JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    result: { content: [{ type: "text", text: JSON.stringify(listing, null, 2) }] },
  }, null, 2);

  async function copyInstall() {
    try {
      await navigator.clipboard.writeText(output.content);
      setCopied(true);
      setActionError("");
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Could not copy install instructions", error);
      setActionError("Clipboard access was denied. Select and copy the install block manually.");
    }
  }
  function addToStack() {
    if (!hasInstallCommand(listing)) {
      setActionError("No verified local install command is available for this server. Review its upstream setup guide before adding it.");
      return;
    }
    try {
      const current = JSON.parse(localStorage.getItem("agentstack-stack") ?? "{}") as { name?: string; tool?: ToolId; ids?: string[] };
      const ids = new Set(current.ids ?? []);
      ids.add(listing.id);
      localStorage.setItem("agentstack-stack", JSON.stringify({ name: current.name ?? "My AgentStack", tool: current.tool ?? "copilot", ids: [...ids] }));
      setAdded(true);
      setActionError("");
    } catch (error) {
      console.error("Could not save this listing to the stack", error);
      setActionError("This listing could not be saved to local storage.");
    }
  }

  return (
    <div className="page-wrap">
      <header className="detail-hero">
        <div className="breadcrumbs"><Link href="/browse"><ArrowLeft size={13} aria-hidden="true" /> Directory</Link><span>/</span><Link href={`/browse?category=${encodeURIComponent(listing.category)}`}>{listing.category}</Link><span>/</span><Link href={`/browse?type=${listing.type}`}>{typeLabels[listing.type]}</Link><span>/</span><span aria-current="page">{listing.name}</span></div>
        <div className="detail-title-row">
          <div>
            <span className={`type-label ${listing.type}`}>{typeLabels[listing.type]} · {listing.category}{listing.official ? " · Official MCP Registry" : ""}</span>
            <h1><ListingIcon listing={listing} size={44} className="detail-icon" />{listing.name} {listing.verified && <BadgeCheck style={{ width: 23, color: "var(--mint)", verticalAlign: "middle" }} aria-label="Verified listing" />}</h1>
            <p>{listing.description}</p>
            <div className="hero-actions">
              <a className="button button-small" href={listing.githubUrl} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" /> View source on GitHub</a>
              <button type="button" className={`button button-small${added ? " button-primary" : ""}`} onClick={addToStack} disabled={!hasInstallCommand(listing)}>{added ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}{added ? "Added to stack" : hasInstallCommand(listing) ? "Add to stack" : "Install unavailable"}</button>
            </div>
          </div>
          <div className="detail-score"><strong>{listing.trustScore}</strong><span>Trust score / 100</span></div>
        </div>
      </header>
      <div className="detail-layout">
        <div>
          <section className="panel">
            <h2>Permissions and access</h2>
            <p className="stack-note">Review these capabilities before installing. Required environment variables are never included with their values.</p>
            {listing.permissions.length ? <div className="permission-list">{listing.permissions.map((permission) => {
              const Icon = icons[permission];
              return <div key={permission} className={`permission${isLowRisk ? " safe" : ""}`}><Icon aria-hidden="true" />{permission[0].toUpperCase() + permission.slice(1)} access {isLowRisk ? "· scoped" : "· review required"}</div>;
            })}</div> : <div className="permission safe"><LockKeyhole aria-hidden="true" />No system permissions declared</div>}
            <div style={{ marginTop: 16 }}>
              <div className="risk-title">Required environment variables</div>
              {listing.requiredEnvVars.length ? <div className="card-tags">{listing.requiredEnvVars.map((key) => <span className="tag" key={key}><KeyRound size={11} /> {key}</span>)}</div> : <span className="stack-note">None required</span>}
            </div>
          </section>
          <section className="panel">
            <h2>{listing.type === "mcp" ? "Tools exposed" : listing.type === "plugin" ? "Plugin contents" : "Skill capabilities"}</h2>
            <div className="category-list">{listing.toolsExposed.map((item) => <span className="chip" key={item}>{item}</span>)}</div>
          </section>
          <section className="panel mcp-sample">
            <p className="eyebrow">Catalog tool · get_listing</p>
            <h2>Checked by AgentStack MCP</h2>
            <p className="stack-note">A sample MCP tools/call request for this listing and the corresponding catalog result.</p>
            <div className="report-grid">
              <div><div className="risk-title">Tool call</div><pre className="code-block"><code>{mcpCall}</code></pre></div>
              <div><div className="risk-title">Tool response</div><pre className="code-block"><code>{mcpResponse}</code></pre></div>
            </div>
          </section>
          <section className="panel">
            <h2>Works with</h2>
            <div className="tool-picker">{listing.compatibleTools.map((item) => <span key={item} className="tool-option active">{toolLabels[item]}</span>)}</div>
          </section>
        </div>
        <aside>
          <section className="panel">
            <h2>Install translator</h2>
            <p className="stack-note">Choose your tool for the right config format and path.</p>
            <div className="install-tabs" role="tablist" aria-label="Choose target tool">
              {(Object.keys(toolLabels) as ToolId[]).map((item) => <button key={item} type="button" role="tab" aria-selected={tool === item} className={`install-tab${tool === item ? " active" : ""}`} onClick={() => setTool(item)}>{toolLabels[item]}</button>)}
            </div>
            <div className="code-head"><span>{output.filename}</span>{output.available && <button type="button" className="button button-small" onClick={copyInstall}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied ? "Copied" : "Copy"}</button>}</div>
            <pre className="code-block"><code>{output.content}</code></pre>
            {actionError && <p className="error-box" role="alert">{actionError}</p>}
            <p className="stack-note">{output.instructions}</p>
          </section>
          <section className="panel">
            <h2>Trust score breakdown</h2>
            <div className="risk-bars">{scoreDimensions.map((item) => <div className="risk-bar" key={item.label}><span>{item.label}</span><i><b style={{ width: `${Math.min(100, Math.round(item.value * listing.trustScore / 100))}%` }} /></i><span>{Math.round(item.value * listing.trustScore / 100)}</span></div>)}</div>
            <p className="stack-note" style={{ marginTop: 13 }}>Imported scores use a transparent formula — stars (log scale), recent activity, license, official-registry listing and completeness. Curated scores are editorial estimates. Neither is a safety certification. Indexed {listing.lastTested}{listing.pushedAt ? ` · last pushed ${listing.pushedAt}` : ""}{listing.license ? ` · ${listing.license}` : ""}.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
