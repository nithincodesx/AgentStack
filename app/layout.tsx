import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

const siteUrl = "https://agent-stack-orpin.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "AgentStack — trusted tools for AI agents", template: "%s · AgentStack" },
  description: "Every MCP server and Agent Skill. Tested. Scored. One-click install for your tool.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "AgentStack — trusted tools for AI agents",
    description: "Find, inspect, and install trusted MCP servers and agent skills.",
    url: siteUrl,
    siteName: "AgentStack",
    type: "website",
    images: [{ url: "/social-card.png", width: 1200, height: 630, alt: "AgentStack: trusted MCP servers and Agent Skills" }],
  },
  twitter: { card: "summary_large_image", title: "AgentStack — trusted tools for AI agents", description: "Find, inspect, and install trusted MCP servers and agent skills.", images: ["/social-card.png"] },
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  manifest: "/manifest.webmanifest",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "AgentStack",
      url: siteUrl,
      description:
        "Trusted directory of MCP servers and Agent Skills for AI coding agents, with trust scores, a SKILL.md security checker, a Free APIs directory and a Video Skills directory.",
      author: { "@id": `${siteUrl}/#author` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${siteUrl}/#app`,
      name: "AgentStack",
      url: siteUrl,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      description:
        "Find, inspect, and install trusted MCP servers and agent skills. Every listing is scored; skills can be security-checked before install.",
      author: { "@id": `${siteUrl}/#author` },
      sameAs: ["https://github.com/nithincodesx/AgentStack"],
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#author`,
      name: "Nithinkrishna T D",
      alternateName: "nithincodesx",
      sameAs: ["https://github.com/nithincodesx"],
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SiteShell>{children}</SiteShell>
        <Analytics />
      </body>
    </html>
  );
}
