(() => {
  const script = document.currentScript;
  const apiBase = (script && script.dataset.apiBase) || (script ? new URL(script.src, document.baseURI).origin : window.location.origin);
  const roots = document.querySelectorAll("[data-agentstack-widget]");

  for (const host of roots) {
    if (host.dataset.agentstackReady === "true") continue;
    host.dataset.agentstackReady = "true";
    const widgetApiBase = host.dataset.apiBase || apiBase;
    const root = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = `
      :host{display:block;color:#e7eee8;font:14px/1.5 system-ui,sans-serif}
      *{box-sizing:border-box}
      .box{max-width:680px;margin:auto;padding:20px;background:#0c100e;border:1px solid #29332d;border-radius:9px}
      .brand{color:#a7e6bd;font-size:11px;font-weight:700;letter-spacing:.13em}
      h2{margin:8px 0;font-size:22px}
      p{color:#aeb9b1;font-size:13px}
      textarea{display:block;width:100%;min-height:180px;padding:12px;background:#070908;color:#e7eee8;border:1px solid #38433b;border-radius:5px;font:12px/1.55 ui-monospace,monospace;resize:vertical}
      button{margin-top:10px;padding:10px 14px;background:#a7e6bd;color:#101712;border:0;border-radius:4px;font-weight:700;cursor:pointer}
      button:disabled{opacity:.6;cursor:wait}
      .result{margin-top:14px;padding:13px;background:#141a16;border:1px solid #303a33;border-radius:5px}
      .score{font-size:28px;font-weight:700}.verdict{margin-left:10px;color:#a7e6bd}
      .error{color:#ffae98}
    `;
    const box = document.createElement("section");
    box.className = "box";
    const brand = document.createElement("div");
    brand.className = "brand";
    brand.textContent = "AGENTSTACK · SKILL CHECK";
    const heading = document.createElement("h2");
    heading.textContent = "Check a skill before you install it";
    const intro = document.createElement("p");
    intro.textContent = "Paste the contents of a SKILL.md for a local, rule-based security check.";
    const form = document.createElement("form");
    const textarea = document.createElement("textarea");
    textarea.setAttribute("aria-label", "SKILL.md contents");
    textarea.placeholder = "---\nname: example-skill\ndescription: Explain what the skill does\n---\n\nSkill instructions...";
    const button = document.createElement("button");
    button.type = "submit";
    button.textContent = "Check skill";
    const output = document.createElement("div");
    output.className = "result";
    output.setAttribute("aria-live", "polite");
    output.hidden = true;
    form.append(textarea, button);
    box.append(brand, heading, intro, form, output);
    root.append(style, box);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const skillMd = textarea.value.trim();
      if (!skillMd) {
        output.hidden = false;
        output.className = "result error";
        output.textContent = "Paste a SKILL.md before running the check.";
        return;
      }

      button.disabled = true;
      button.textContent = "Checking…";
      output.hidden = false;
      output.className = "result";
      output.textContent = "Analyzing skill instructions…";
      try {
        const response = await fetch(new URL("/api/check", widgetApiBase), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ skillMd }),
        });
        const report = await response.json();
        if (!response.ok) throw new Error(report.error || `Checker returned HTTP ${response.status}`);
        const score = document.createElement("strong");
        score.className = "score";
        score.textContent = `${report.score} / 100`;
        const verdict = document.createElement("span");
        verdict.className = "verdict";
        verdict.textContent = report.verdict;
        const summary = document.createElement("p");
        summary.textContent = `${report.grade} grade · ${report.findings.length} findings`;
        output.replaceChildren(score, verdict, summary);
      } catch (error) {
        output.className = "result error";
        output.textContent = error instanceof Error ? error.message : "The skill could not be checked.";
      } finally {
        button.disabled = false;
        button.textContent = "Check skill";
      }
    });
  }
})();
