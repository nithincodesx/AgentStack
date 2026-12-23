import type { Metadata } from "next";
import SubmitForm from "./submit-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Submit an MCP Server or Agent Skill",
  description:
    "Suggest an MCP server, Agent Skill or Claude Code plugin for the AgentStack directory. Generate a ready-to-send listing submission from its GitHub repository.",
  path: "/submit",
});

export default function SubmitPage() {
  return <SubmitForm />;
}
