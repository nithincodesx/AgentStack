import * as vscode from "vscode";
import { basename, extname, normalize } from "node:path";
import { allListings } from "./catalog/listings";
import { analyzeSkill } from "./checker/analyze";
import type { Finding, FindingSeverity, SkillAnalysis } from "./checker/types";
import { mapFindingsToDiagnostics } from "./diagnostics";
import { scoreColor } from "./score";

const severityOrder: FindingSeverity[] = ["critical", "high", "medium", "low"];
const analyses = new Map<string, SkillAnalysis>();
let diagnosticCollection: vscode.DiagnosticCollection;
let statusItem: vscode.StatusBarItem;
let autoCheckTimer: ReturnType<typeof setTimeout> | undefined;

function isSkillMarkdownPath(filePath: string): boolean {
  if (extname(filePath).toLowerCase() !== ".md") return false;
  const segments = normalize(filePath).split(/[\\/]+/).filter(Boolean);
  return basename(filePath).toLowerCase() === "skill.md"
    || segments.some((segment) => segment.toLowerCase() === "skills");
}

function setting<T>(key: string, fallback: T): T {
  return vscode.workspace.getConfiguration("agentstack").get<T>(key, fallback);
}

function minSeverity(): FindingSeverity {
  const configured = setting<string>("minSeverity", "low");
  return severityOrder.includes(configured as FindingSeverity)
    ? configured as FindingSeverity
    : "low";
}

function updateStatus(editor: vscode.TextEditor | undefined): void {
  if (!editor || !isSkillMarkdownPath(editor.document.uri.fsPath)) {
    statusItem.hide();
    return;
  }
  const analysis = analyses.get(editor.document.uri.toString());
  if (!analysis) {
    statusItem.text = "$(shield) AgentStack";
    statusItem.tooltip = "Check this skill with AgentStack";
    statusItem.color = undefined;
    statusItem.backgroundColor = undefined;
  } else {
    statusItem.text = `$(shield) ${analysis.score} ${analysis.grade}`;
    statusItem.tooltip = `AgentStack score: ${analysis.score}/100 (${analysis.verdict})`;
    const color = scoreColor(analysis.grade);
    statusItem.color = color === "green"
      ? new vscode.ThemeColor("testing.iconPassed")
      : color === "yellow"
        ? new vscode.ThemeColor("editorWarning.foreground")
        : new vscode.ThemeColor("errorForeground");
  }
  statusItem.show();
}

function vscodeSeverity(level: "Error" | "Warning" | "Information"): vscode.DiagnosticSeverity {
  if (level === "Error") return vscode.DiagnosticSeverity.Error;
  if (level === "Warning") return vscode.DiagnosticSeverity.Warning;
  return vscode.DiagnosticSeverity.Information;
}

function checkDocument(document: vscode.TextDocument): SkillAnalysis {
  const relativePath = vscode.workspace.asRelativePath(document.uri, false) || basename(document.uri.fsPath);
  const analysis = analyzeSkill(document.getText(), [], undefined, relativePath);
  const normalizedFindings: Finding[] = analysis.findings.map((finding) => ({
    ...finding,
    file: finding.file === "SKILL.md" ? relativePath : finding.file,
  }));
  const updatedAnalysis = { ...analysis, findings: normalizedFindings };
  analyses.set(document.uri.toString(), updatedAnalysis);

  const diagnostics = mapFindingsToDiagnostics(normalizedFindings, minSeverity()).map((entry) => {
    const lineIndex = Math.min(entry.line - 1, Math.max(0, document.lineCount - 1));
    const line = document.lineAt(lineIndex);
    const diagnostic = new vscode.Diagnostic(
      new vscode.Range(lineIndex, 0, lineIndex, line.text.length),
      entry.message,
      vscodeSeverity(entry.level),
    );
    diagnostic.code = entry.finding.id;
    diagnostic.source = "AgentStack";
    return diagnostic;
  });
  diagnosticCollection.set(document.uri, diagnostics);
  updateStatus(vscode.window.activeTextEditor);
  return updatedAnalysis;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

function renderReport(
  title: string,
  reports: Array<{ label: string; analysis: SkillAnalysis }>,
): string {
  const average = reports.length
    ? Math.round(reports.reduce((sum, report) => sum + report.analysis.score, 0) / reports.length)
    : 0;
  const gaugeColor = average >= 80 ? "#34d399" : average >= 60 ? "#facc15" : "#f87171";
  const cards = reports.map(({ label, analysis }) => {
    const findings = analysis.findings.length
      ? analysis.findings.map((finding) => `
        <li class="${escapeHtml(finding.severity)}">
          <strong>${escapeHtml(finding.severity.toUpperCase())} · ${escapeHtml(finding.title)}</strong>
          <span>${escapeHtml(label)}:${finding.line}</span>
          <p>${escapeHtml(finding.explanation)}</p>
          <p><b>Suggested fix:</b> ${escapeHtml(finding.recommendation)}</p>
        </li>`).join("")
      : "<li><strong>No findings</strong><p>No checker findings for this file.</p></li>";
    const permissions = analysis.permissions.length
      ? analysis.permissions.map((permission) => `<span class="permission">${escapeHtml(permission)}</span>`).join("")
      : "<span class=\"muted\">None detected</span>";
    return `<section class="report">
      <header><h2>${escapeHtml(label)}</h2><b>${analysis.score}/100 · ${analysis.grade}</b></header>
      <p class="verdict">${escapeHtml(analysis.verdict)} · ${analysis.findings.length} finding(s)</p>
      <h3>Permissions detected</h3><div class="permissions">${permissions}</div>
      <h3>Findings and fixes</h3><ul>${findings}</ul>
    </section>`;
  }).join("");

  return `<!doctype html><html lang="en"><head><meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <style>
      :root{color-scheme:light dark;font-family:var(--vscode-font-family);color:var(--vscode-foreground);background:var(--vscode-editor-background)}
      body{max-width:980px;margin:32px auto;padding:0 24px}h1{font-size:26px;margin:0 0 24px}
      .hero{display:flex;align-items:center;gap:22px;margin:24px 0 32px}
      .gauge{position:relative;width:112px;height:112px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(${gaugeColor} ${average * 3.6}deg,#5554 0)}
      .gauge:before{content:"";position:absolute;width:84px;height:84px;border-radius:50%;background:var(--vscode-editor-background)}
      .gauge b{z-index:1;font-size:26px}.report{border:1px solid var(--vscode-panel-border);border-radius:8px;padding:20px;margin:20px 0}
      header{display:flex;justify-content:space-between;align-items:baseline;gap:12px}h2{font-size:19px;overflow-wrap:anywhere}
      h3{margin:22px 0 10px}.verdict,.muted{opacity:.75}.permissions{display:flex;gap:8px;flex-wrap:wrap}
      .permission{background:var(--vscode-badge-background);color:var(--vscode-badge-foreground);padding:4px 9px;border-radius:12px}
      ul{list-style:none;padding:0}li{border-left:3px solid #94a3b8;padding:12px 14px;margin:10px 0;background:var(--vscode-sideBar-background)}
      li.critical,li.high{border-color:#f87171}li.medium{border-color:#facc15}li.low{border-color:#60a5fa}
      li span{float:right;opacity:.7}li p{margin:8px 0 0;line-height:1.5}li strong{line-height:1.5}
    </style></head><body><h1>${escapeHtml(title)}</h1>
    <div class="hero"><div class="gauge"><b>${average}</b></div><div><h2>Overall score ${average}/100</h2>
      <p>${reports.length} skill file(s) checked</p></div></div>${cards}</body></html>`;
}

function showReport(
  title: string,
  reports: Array<{ label: string; analysis: SkillAnalysis }>,
): void {
  const panel = vscode.window.createWebviewPanel(
    "agentstack.report",
    title,
    vscode.ViewColumn.Beside,
    { enableScripts: false, localResourceRoots: [] },
  );
  panel.webview.html = renderReport(title, reports);
}

function writeSummary(reports: Array<{ label: string; analysis: SkillAnalysis }>): void {
  const output = vscode.window.createOutputChannel("AgentStack");
  output.clear();
  output.appendLine(`Checked ${reports.length} skill file(s):`);
  for (const { label, analysis } of reports) {
    output.appendLine(`- ${label}: ${analysis.score}/100 (${analysis.grade}, ${analysis.verdict}), ${analysis.findings.length} finding(s)`);
  }
  output.show(true);
}

async function checkThisSkill(): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor || extname(editor.document.uri.fsPath).toLowerCase() !== ".md") {
    void vscode.window.showWarningMessage("Open a Markdown skill file before running this check.");
    return;
  }
  const analysis = checkDocument(editor.document);
  const label = vscode.workspace.asRelativePath(editor.document.uri, false);
  writeSummary([{ label, analysis }]);
  showReport("AgentStack Skill Report", [{ label, analysis }]);
}

async function checkWorkspaceSkills(): Promise<void> {
  if (!vscode.workspace.workspaceFolders?.length) {
    void vscode.window.showWarningMessage("Open a workspace folder to scan its skills.");
    return;
  }
  const uris = await vscode.workspace.findFiles(
    "**/*.md",
    "**/{node_modules,.git,.next,dist}/**",
    10000,
  );
  const reports: Array<{ label: string; analysis: SkillAnalysis }> = [];
  for (const uri of uris) {
    if (!isSkillMarkdownPath(uri.fsPath)) continue;
    try {
      const document = await vscode.workspace.openTextDocument(uri);
      reports.push({
        label: vscode.workspace.asRelativePath(uri, false),
        analysis: checkDocument(document),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      vscode.window.setStatusBarMessage(`AgentStack skipped a file: ${message}`, 5000);
    }
  }
  writeSummary(reports);
  showReport("AgentStack Workspace Skills Report", reports);
}

function makeListingConfig(listing: (typeof allListings)[number]): { language: string; content: string } {
  if (listing.type === "mcp") {
    const packageName = listing.install.npmPackage;
    const serverName = listing.slug.replace(/[^a-zA-Z0-9_-]/g, "-");
    const server = {
      command: packageName ? "npx" : "node",
      args: packageName ? ["-y", packageName] : [],
      env: Object.fromEntries(listing.requiredEnvVars.map((name) => [name, `\${${name}}`])),
    };
    return {
      language: "json",
      content: `${JSON.stringify({
        $schema: "https://modelcontextprotocol.io/schemas/servers.json",
        mcpServers: { [serverName]: server },
        _agentstack: {
          name: listing.name,
          description: listing.description,
          source: listing.githubUrl,
          installCommand: listing.install.command ?? null,
          permissions: listing.permissions,
        },
      }, null, 2)}\n`,
    };
  }
  return {
    language: "markdown",
    content: `# ${listing.name} — install notes\n\n${listing.description}\n\n- Source: ${listing.githubUrl}\n- Author: ${listing.author}\n- Listing trust score: ${listing.trustScore}/100\n- Detected permissions: ${listing.permissions.length ? listing.permissions.join(", ") : "none listed"}\n\nReview the upstream skill and its instructions before adding it to your workspace. This listing entry is a discovery aid, not a verified installation package.\n`,
  };
}

async function searchListings(): Promise<void> {
  const items = allListings.map((listing) => ({
    label: listing.name,
    description: `${listing.type.toUpperCase()} · ${listing.category} · Trust ${listing.trustScore}`,
    detail: listing.description,
    listing,
  }));
  const selected = await vscode.window.showQuickPick(items, {
    title: "Search AgentStack Listings",
    placeHolder: `Search ${items.length} bundled listings by name or category`,
    matchOnDescription: true,
    matchOnDetail: true,
  });
  if (!selected) return;

  if (setting("blockInstallOnCritical", true) && selected.listing.trustScore < 40) {
    const choice = await vscode.window.showWarningMessage(
      `This listing scored ${selected.listing.trustScore}/100. Review its source before installing.`,
      { modal: true },
      "Open Configuration Anyway",
    );
    if (choice !== "Open Configuration Anyway") return;
  }
  const config = makeListingConfig(selected.listing);
  const document = await vscode.workspace.openTextDocument({
    language: config.language,
    content: config.content,
  });
  await vscode.window.showTextDocument(document, { preview: false });
}

function scheduleActiveCheck(document: vscode.TextDocument): void {
  if (!setting("enableAutoCheck", true) || !isSkillMarkdownPath(document.uri.fsPath)) return;
  if (autoCheckTimer) clearTimeout(autoCheckTimer);
  autoCheckTimer = setTimeout(() => {
    checkDocument(document);
  }, 400);
}

export function activate(context: vscode.ExtensionContext): void {
  diagnosticCollection = vscode.languages.createDiagnosticCollection("agentstack");
  statusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 20);
  statusItem.command = "agentstack.checkThisSkill";
  context.subscriptions.push(diagnosticCollection, statusItem);

  context.subscriptions.push(
    vscode.commands.registerCommand("agentstack.checkThisSkill", checkThisSkill),
    vscode.commands.registerCommand("agentstack.checkWorkspaceSkills", checkWorkspaceSkills),
    vscode.commands.registerCommand("agentstack.searchListings", searchListings),
    vscode.window.onDidChangeActiveTextEditor((editor) => {
      updateStatus(editor);
      if (editor) scheduleActiveCheck(editor.document);
    }),
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (vscode.window.activeTextEditor?.document === event.document) {
        scheduleActiveCheck(event.document);
      }
    }),
    vscode.workspace.onDidSaveTextDocument((document) => scheduleActiveCheck(document)),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("agentstack")) {
        const editor = vscode.window.activeTextEditor;
        if (editor && isSkillMarkdownPath(editor.document.uri.fsPath)) {
          checkDocument(editor.document);
        }
      }
    }),
  );

  updateStatus(vscode.window.activeTextEditor);
  if (vscode.window.activeTextEditor) {
    scheduleActiveCheck(vscode.window.activeTextEditor.document);
  }
}

export function deactivate(): void {
  if (autoCheckTimer) clearTimeout(autoCheckTimer);
}
