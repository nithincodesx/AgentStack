#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const process = require("node:process");
const { analyzeSkill } = require("./dist/lib/checker/analyze.js");
const { analyzeGitHubSkillRepository } = require("./dist/lib/checker/github.js");
const colors = {
  red: (text) => `\u001b[31m${text}\u001b[0m`,
  yellow: (text) => `\u001b[33m${text}\u001b[0m`,
  green: (text) => `\u001b[32m${text}\u001b[0m`,
  bold: (text) => `\u001b[1m${text}\u001b[0m`,
};
const paint = (color, text) => process.stdout.isTTY ? colors[color](text) : text;

async function main() {
  const input = process.argv[2];
  if (!input || process.argv.length > 3) {
    console.error("Usage: npx agentstack-check <SKILL.md path | public GitHub repository URL>");
    process.exitCode = 2;
    return;
  }

  let report;
  let title;
  if (/^https:\/\//i.test(input)) {
    const result = await analyzeGitHubSkillRepository(input);
    report = result.report;
    title = input;
    for (const warning of result.warnings) console.warn(paint("yellow", `Warning: ${warning}`));
  } else {
    const filename = path.resolve(input);
    if (!fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
      throw new Error(`File not found: ${filename}`);
    }
    const content = fs.readFileSync(filename, "utf8");
    if (Buffer.byteLength(content, "utf8") > 250_000) throw new Error("The Markdown file exceeds the 250 KB safety limit.");
    report = analyzeSkill(content);
    title = path.basename(filename);
  }

  const verdictColor = report.verdict === "Safe" ? "green" : report.verdict === "Use With Caution" ? "yellow" : "red";
  console.log(paint("bold", `AgentStack check: ${title}`));
  console.log(`Trust score: ${report.score}/100 · Grade ${report.grade}`);
  console.log(`Verdict: ${paint(verdictColor, report.verdict)}`);
  const critical = report.findings.filter((finding) => finding.severity === "critical");
  if (critical.length) {
    console.log(paint("red", `\nCritical findings (${critical.length})`));
    for (const finding of critical) {
      console.log(`  ${finding.file ?? "SKILL.md"}:${finding.line} ${finding.title}`);
      console.log(`  > ${finding.excerpt}`);
      console.log(`  Fix: ${finding.recommendation}`);
    }
  } else {
    console.log("\nNo critical findings.");
  }
  if (report.verdict === "Do Not Install") process.exitCode = 1;
}

main().catch((error) => {
  console.error(`AgentStack check failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 2;
});
