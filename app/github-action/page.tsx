import { readFileSync } from "node:fs";
import { pageMetadata } from "@/lib/seo";
import { join } from "node:path";

export const metadata = pageMetadata({
  title: "SKILL.md Security Check GitHub Action",
  description: "Scan SKILL.md files locally in a GitHub Actions runner with AgentStack and block do-not-install verdicts on pull requests.",
  path: "/github-action",
});

const workflow = readFileSync(join(process.cwd(), "public", "agentstack-check.yml"), "utf8");

export default function GitHubActionPage() {
  return <div className="page-wrap">
    <header className="page-head"><span className="eyebrow">Automated checks / GitHub Actions</span><h1>Scan every skill pull request.</h1><p>Add this workflow to your skill repository. By default, the AgentStack CLI analyzes matched SKILL.md files locally in the runner; their contents are not submitted to AgentStack.</p></header>
    <section className="panel">
      <h2>Three steps</h2>
      <ol className="check-list">
        <li>Create <code>.github/workflows/agentstack-check.yml</code> in your repository.</li>
        <li>Paste the workflow below and commit it to your default branch.</li>
        <li>Open or update a pull request that changes a SKILL.md. The local scan reports scores and blocks do-not-install verdicts.</li>
      </ol>
      <h2>Data handling</h2>
      <ul className="check-list">
        <li><strong>Default (external-check: false):</strong> the workflow installs the CLI from AgentStack's public GitHub repository, then runs it on each matched SKILL.md in the runner. Skill contents and findings stay in the runner; nothing is POSTed to the AgentStack service.</li>
        <li>The runner contacts GitHub to check out the repository and npm to resolve/download the CLI package. The workflow needs read-only repository permission.</li>
        <li><strong>Optional hosted check:</strong> only when manually dispatching the workflow with <code>external-check</code> enabled, it first verifies the repository is public through the GitHub API. It aborts for private, internal, or unverifiable repositories.</li>
        <li>After that opt-in, only files whose basename is <code>SKILL.md</code> are sent to the configured AgentStack checker API. Other files and referenced scripts are never sent. The hosted service receives those SKILL.md contents.</li>
      </ul>
      <p className="stack-note">The public workflow uses AgentStack's hosted API only when explicitly enabled. You can review or remove the external-check branch before adding the workflow.</p>
      <p><a className="text-link" href="/agentstack-check.yml" download>Download the workflow file</a></p>
      <pre className="code-block" style={{ maxHeight: 680, overflow: "auto", whiteSpace: "pre-wrap" }}><code>{workflow}</code></pre>
    </section>
  </div>;
}
