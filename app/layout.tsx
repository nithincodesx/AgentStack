import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

const siteUrl = "https://agent-stack-orpin.vercel.app";
// Default title/description only: every route sets its own self-canonical
// (see lib/seo.ts pageMetadata). No canonical here — inheriting "/" told
// search engines every page was the homepage.
const defaultTitle = "AgentStack — MCP Servers, Agent Skills & Claude Code Plugins";
const defaultDescription =
  "Browse MCP servers, Agent Skills and Claude Code plugins — indexed and trust-scored, with install configs, permissions and a free SKILL.md security checker.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: defaultTitle, template: "%s · AgentStack" },
  description: defaultDescription,
  openGraph: {
    title: defaultTitle,
    description: defaultDescription,
    url: siteUrl,
    siteName: "AgentStack",
    type: "website",
    images: [{ url: "/social-card.png", width: 1200, height: 630, alt: "AgentStack: MCP servers, Agent Skills and Claude Code plugins, indexed and trust-scored" }],
  },
  twitter: { card: "summary_large_image", title: defaultTitle, description: defaultDescription, images: ["/social-card.png"] },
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
        "Directory of MCP servers, Agent Skills and Claude Code plugins for AI coding agents, indexed and trust-scored, with a SKILL.md security checker, a Free APIs directory and a Video Skills directory.",
      author: { "@id": `${siteUrl}/#author` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${siteUrl}/browse?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${siteUrl}/#app`,
      name: "AgentStack",
      url: siteUrl,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      description:
        "Find, inspect, and install MCP servers, Agent Skills and Claude Code plugins. Every listing is indexed and trust-scored; skills can be security-checked before install.",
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
