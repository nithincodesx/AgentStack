import type { Metadata } from "next";
import ConverterTool from "./converter-tool";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Convert Agent Skills Between Tools",
  description:
    "Convert a SKILL.md between Claude Code, Codex, Cursor, Copilot and Windsurf formats — frontmatter and file paths rewritten for the target tool, in your browser.",
  path: "/converter",
});

export default function ConverterPage() {
  return <ConverterTool />;
}
