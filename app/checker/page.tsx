import type { Metadata } from "next";
import CheckerTool from "./checker-tool";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "SKILL.md Security Checker",
  description:
    "Scan a SKILL.md before you install it: shell commands, network calls, credential access and hidden instructions, checked line by line in your browser. Free, no account, nothing uploaded.",
  path: "/checker",
});

export default function CheckerPage() {
  return <CheckerTool />;
}
