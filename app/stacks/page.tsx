import type { Metadata } from "next";
import StacksBuilder from "./stacks-builder";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Build an MCP Server & Agent Skill Stack",
  description:
    "Pick MCP servers and Agent Skills, then export one merged install config for Copilot, Cursor, Claude Code, Codex or Windsurf.",
  path: "/stacks",
});

export default function StacksPage() {
  return <StacksBuilder />;
}
