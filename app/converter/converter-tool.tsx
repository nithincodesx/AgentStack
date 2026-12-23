"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download, RefreshCw } from "lucide-react";
import { toolLabels, type ToolId } from "@/lib/listing-types";
import { convertSkill } from "@/lib/converter";

const starter = `---
name: project-review
description: Review project changes for correctness, clarity, and missing edge cases.
---

Read the current changes and identify concrete defects before suggesting improvements.
Save notes to .claude/skills/project-review/review.md.
If you use Claude Code, inspect the affected files and report any errors directly.
`;

function saveText(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "SKILL.md";
  link.click();
  URL.revokeObjectURL(url);
}

export default function ConverterTool() {
  const [source, setSource] = useState(starter);
  const [from, setFrom] = useState<ToolId>("claude-code");
  const [to, setTo] = useState<ToolId>("copilot");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const converted = useMemo(() => source.trim() ? convertSkill(source, from, to) : "", [from, source, to]);

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(converted);
      setCopied(true);
      setCopyError("");
      window.setTimeout(() => setCopied(false), 1600);
    } catch (error) {
      console.error("Could not copy converted skill", error);
      setCopyError("Clipboard access was denied. Select and copy the converted text manually.");
    }
  }
  return (
    <div className="page-wrap">
      <header className="page-head"><span className="eyebrow">Convert / cross-tool skills</span><h1>One skill. Every agent.</h1><p>Translate frontmatter, tool references, and install paths with transparent rules. No content leaves this page.</p></header>
      <section className="panel" style={{ marginTop: 24 }}>
        <div className="tool-picker" style={{ alignItems: "end", marginBottom: 16 }}>
          <label className="form-field"><span className="filter-label">From</span><select className="select" value={from} onChange={(event) => setFrom(event.target.value as ToolId)}>{Object.entries(toolLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
          <RefreshCw size={17} style={{ color: "var(--mint)", marginBottom: 12 }} aria-hidden="true" />
          <label className="form-field"><span className="filter-label">Convert to</span><select className="select" value={to} onChange={(event) => setTo(event.target.value as ToolId)}>{Object.entries(toolLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        </div>
        <div className="checker-layout" style={{ gridTemplateColumns: "1fr 1fr", paddingTop: 0 }}>
          <div className="form-field"><label htmlFor="skill-source">Source SKILL.md</label><textarea id="skill-source" className="checker-input" value={source} onChange={(event) => setSource(event.target.value)} placeholder="Paste a SKILL.md file…" /></div>
          <div className="form-field"><label htmlFor="skill-result">Converted output</label><textarea id="skill-result" className="checker-input" value={converted} readOnly placeholder="Converted skill appears here…" /></div>
        </div>
        <p className="stack-note">Conversion adjusts standard frontmatter, known tool-specific folder paths, and explicit tool names. It cannot safely infer custom conventions; review the output before use.</p>
        <div className="report-actions"><button type="button" className="button button-primary" disabled={!converted} onClick={copyResult}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied ? "Copied" : "Copy converted skill"}</button><button type="button" className="button" disabled={!converted} onClick={() => saveText(converted)}><Download aria-hidden="true" />Download SKILL.md</button></div>
        {copyError && <p className="error-box" role="alert">{copyError}</p>}
      </section>
    </div>
  );
}
