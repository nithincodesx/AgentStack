import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://agentstack.dev"),
  title: { default: "AgentStack — trusted tools for AI agents", template: "%s · AgentStack" },
  description: "Every MCP server and Agent Skill. Tested. Scored. One-click install for your tool.",
  openGraph: {
    title: "AgentStack — trusted tools for AI agents",
    description: "Find, inspect, and install trusted MCP servers and agent skills.",
    url: "https://agentstack.dev",
    siteName: "AgentStack",
    type: "website",
    images: [{ url: "/social-card.png", width: 1200, height: 630, alt: "AgentStack: trusted MCP servers and Agent Skills" }],
  },
  twitter: { card: "summary_large_image", title: "AgentStack — trusted tools for AI agents", description: "Find, inspect, and install trusted MCP servers and agent skills.", images: ["/social-card.png"] },
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
