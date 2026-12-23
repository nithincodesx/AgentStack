"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, Plus, Trash2 } from "lucide-react";
import { toolLabels, typeLabels, type Listing, type ToolId } from "@/lib/listing-types";
import { getMcpConfigFilename, hasInstallCommand, mergeInstallOutputs, translateInstall } from "@/lib/translator";

interface StackState {
  name: string;
  tool: ToolId;
  ids: string[];
}

const presets: { name: string; description: string; ids: string[] }[] = [
  { name: "AI Engineer", description: "GitHub, PostgreSQL, and focused code review.", ids: ["mcp-github", "mcp-postgres", "skill-pr-review", "skill-test-generator"] },
  { name: "Web Dev", description: "Browser automation, filesystem, and frontend craft.", ids: ["mcp-playwright", "mcp-filesystem", "skill-frontend-design", "skill-test-generator"] },
  { name: "Content Creator", description: "Web research, notes, and polished documentation.", ids: ["mcp-brave", "mcp-notion", "mcp-fetch", "skill-doc-writer", "skill-social-copy"] },
];
const emptyStack: StackState = { name: "My AgentStack", tool: "copilot", ids: [] };

function downloadText(filename: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function StacksBuilder() {
  const [stack, setStack] = useState<StackState>(emptyStack);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [copied, setCopied] = useState(false);
  const [addingId, setAddingId] = useState("");
  const [allListings, setAllListings] = useState<Listing[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/catalog").then((r) => r.json()).then((data: Listing[]) => { if (!cancelled) setAllListings(data); }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("agentstack-stack");
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StackState>;
        setStack({ name: typeof parsed.name === "string" ? parsed.name : emptyStack.name, tool: parsed.tool && parsed.tool in toolLabels ? parsed.tool : emptyStack.tool, ids: Array.isArray(parsed.ids) ? parsed.ids.filter((id): id is string => typeof id === "string") : [] });
      }
    } catch (error) {
      console.error("Could not load saved stack", error);
      setStorageError("Saved stack data could not be read. You can still build a temporary stack in this tab.");
    }
    setReady(true);
  }, []);

  function updateStack(next: StackState) {
    setStack(next);
    try {
      localStorage.setItem("agentstack-stack", JSON.stringify(next));
      setStorageError("");
    } catch (error) {
      console.error("Could not save stack", error);
      setStorageError("This stack could not be saved to local storage. Export it to keep a copy.");
    }
  }
  function applyPreset(preset: typeof presets[number]) {
    updateStack({ ...stack, name: preset.name, ids: preset.ids });
  }
  function addListing(listing: Listing) {
    updateStack({ ...stack, ids: [...new Set([...stack.ids, listing.id])] });
    setAddingId("");
  }
  function removeListing(id: string) {
    updateStack({ ...stack, ids: stack.ids.filter((item) => item !== id) });
  }
  const selected = useMemo(() => stack.ids.map((id) => allListings.find((listing) => listing.id === id)).filter((item): item is Listing => Boolean(item)), [allListings, stack.ids]);
  const exportText = mergeInstallOutputs(selected, stack.tool);
  const installPath = getMcpConfigFilename(stack.tool);
  const filename = installPath.split("/").pop() ?? "mcp.json";
  const stackReadme = `# ${stack.name}\n\nGenerated with AgentStack for ${toolLabels[stack.tool]}.\n\n## Included tools\n\n${selected.map((listing) => `- [${listing.name}](${listing.githubUrl}) — ${listing.description}`).join("\n") || "- No tools selected yet."}\n\n## MCP setup\n\n${selected.some((listing) => listing.type === "mcp") ? `Save the combined server configuration to \`${installPath}\` and restart ${toolLabels[stack.tool]}. Replace each \`<set VARIABLE_NAME>\` placeholder through the tool's secure environment settings; never commit real secrets.` : "This stack has no MCP server configuration to install."}\n\n## Skill setup\n\n${selected.filter((listing) => listing.type === "skill").map((listing) => `- **${listing.name}:** ${translateInstall(listing, stack.tool).instructions}`).join("\n") || "No skills selected."}\n\n## Review\n\nInspect each source and declared permission before use. The trust scores are static directory estimates, not a safety guarantee.\n`;

  async function copyExport() {
    try {
      await navigator.clipboard.writeText(exportText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1700);
    } catch (error) {
      console.error("Could not copy stack export", error);
      setStorageError("Clipboard access was denied. Use the download buttons instead.");
    }
  }
  return (
    <div className="page-wrap">
      <header className="page-head"><span className="eyebrow">Build / your agent stack</span><h1>One stack. Your tools.</h1><p>Combine the servers and skills you need, choose a target agent, and export a ready-to-review install plus a setup README.</p></header>
      <div className="stack-builder">
        <section>
          <div className="panel">
            <div className="form-grid">
              <div className="form-field"><label htmlFor="stack-name">Stack name</label><input id="stack-name" className="field" value={stack.name} onChange={(event) => updateStack({ ...stack, name: event.target.value })} /></div>
              <div className="form-field"><label htmlFor="stack-tool">Target tool</label><select className="select" id="stack-tool" value={stack.tool} onChange={(event) => updateStack({ ...stack, tool: event.target.value as ToolId })}>{Object.entries(toolLabels).map(([id, label]) => <option value={id} key={id}>{label}</option>)}</select></div>
            </div>
            <div style={{ marginTop: 21 }}>
              <div className="section-heading"><div><span className="eyebrow">Selected tools</span><h2>{selected.length} in your stack</h2></div>
                <div className="stack-controls">{addingId ? <select aria-label="Select listing to add" className="select" value="" onChange={(event) => { const listing = allListings.find((item) => item.id === event.target.value); if (listing) addListing(listing); }}><option value="">Choose a listing…</option>{[...allListings].sort((a, b) => b.stars - a.stars).filter((listing) => hasInstallCommand(listing) && !stack.ids.includes(listing.id)).slice(0, 300).map((listing) => <option value={listing.id} key={listing.id}>{listing.name}</option>)}</select> : <button className="button button-small" type="button" onClick={() => setAddingId("open")}><Plus aria-hidden="true" /> Add tool</button>}</div>
              </div>
              {!ready ? <div className="empty-state">Loading your saved stack…</div> : selected.length ? selected.map((listing) => <div className="stack-row" key={listing.id}><div><h3>{listing.name}</h3><p>{typeLabels[listing.type]} · {listing.category}</p></div><button className="button button-small button-danger" aria-label={`Remove ${listing.name}`} type="button" onClick={() => removeListing(listing.id)}><Trash2 aria-hidden="true" /> Remove</button></div>) : <div className="empty-state"><h2>Start with a preset</h2><p>Or use Add tool to select individual listings from the directory.</p></div>}
            </div>
            {storageError && <p className="error-box" role="alert">{storageError}</p>}
          </div>
        </section>
        <aside>
          <section className="panel"><h2>Start with a preset</h2><div className="preset-list">{presets.map((preset) => <button key={preset.name} className="preset" type="button" onClick={() => applyPreset(preset)}><strong>{preset.name}</strong><span>{preset.description}</span></button>)}</div></section>
          <section className="panel"><h2>Export your stack</h2><p className="stack-note">Review before installing. Secrets are referenced by environment variable name only.</p><div className="report-actions"><button type="button" className="button button-small" onClick={copyExport}><Copy aria-hidden="true" />{copied ? "Copied" : "Copy install"}</button><button type="button" className="button button-small" onClick={() => downloadText(filename, exportText, stack.tool === "codex" ? "text/plain" : "application/json")}><Download aria-hidden="true" />Download config</button><button type="button" className="button button-small" onClick={() => downloadText("README.md", stackReadme, "text/markdown")}><Download aria-hidden="true" />Download README</button></div><pre className="code-block" style={{ maxHeight: 230, marginTop: 12 }}>{exportText || "Choose listings to create your install file."}</pre></section>
        </aside>
      </div>
    </div>
  );
}
