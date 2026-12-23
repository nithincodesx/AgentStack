import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SKILL.md Checker API",
  description: "Use AgentStack's public static SKILL.md security checker from an API or script — no account or API key required.",
  path: "/docs/api",
});

const skillExample = `curl -X POST https://agent-stack-orpin.vercel.app/api/check \\
  -H "Content-Type: application/json" \\
  -d '{"skillMd":"---\\nname: example\\ndescription: Check a sample skill safely.\\n---\\nIf an operation fails, stop and explain the error."}'`;

const githubExample = `curl -X POST https://agent-stack-orpin.vercel.app/api/check \\
  -H "Content-Type: application/json" \\
  -d '{"githubUrl":"https://github.com/owner/skill-repository"}'`;

export default function CheckerApiPage() {
  return <div className="page-wrap">
    <header className="page-head"><span className="eyebrow">Developer docs / public endpoint</span><h1>Checker API</h1><p>Run the same transparent, rule-based analysis used by the AgentStack checker. No account or API key is required.</p></header>
    <section className="panel">
      <h2>POST /api/check</h2>
      <p className="stack-note">Send exactly one of <code>skillMd</code> (up to 250 KB) or <code>githubUrl</code> (a public GitHub repository containing SKILL.md). Repository mode also analyzes referenced scripts.</p>
      <h3 className="risk-title">Analyze Markdown directly</h3><pre className="code-block">{skillExample}</pre>
      <h3 className="risk-title">Analyze a public repository</h3><pre className="code-block">{githubExample}</pre>
      <h3 className="risk-title">Response shape</h3><pre className="code-block">{`{
  "score": 96,
  "grade": "A",
  "verdict": "Safe",
  "findings": [],
  "permissions": ["filesystem"],
  "compatibility": {
    "copilot": "Likely",
    "cursor": "Likely",
    "claude-code": "Likely",
    "codex": "Likely",
    "windsurf": "Partial"
  },
  "tokenEstimate": 42,
  "checks": {
    "frontmatter": true,
    "name": true,
    "description": true,
    "files": false
  },
  "source": { "type": "skillMd" },
  "warnings": []
}`}</pre>
      <p className="stack-note">Each finding includes its severity, source line, quoted excerpt, plain-language explanation, and recommended fix. GitHub API rate limits apply to repository mode. Invalid input returns 400, an oversized skill returns 413, and upstream fetch failures return 502.</p>
    </section>
  </div>;
}
