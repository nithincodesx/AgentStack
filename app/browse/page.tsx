import type { Metadata } from "next";
import Link from "next/link";
import BrowseExplorer from "./browse-explorer";
import { SectionTitle } from "@/components/section-title";
import { allListings } from "@/data/listings";
import { pageMetadata } from "@/lib/seo";

const count = (n: number) => n.toLocaleString("en-US");
const total = allListings.length;
const mcpCount = allListings.filter((listing) => listing.type === "mcp").length;
const skillCount = allListings.filter((listing) => listing.type === "skill").length;
const pluginCount = allListings.filter((listing) => listing.type === "plugin").length;

export const metadata: Metadata = pageMetadata({
  title: `Browse ${count(total)} MCP Servers, Agent Skills & Claude Code Plugins`,
  description: `Search and filter ${count(mcpCount)} MCP servers, ${count(skillCount)} Agent Skills and ${count(pluginCount)} Claude Code plugins by category, tool, trust score and verified status — with install configs and permissions for each.`,
  path: "/browse",
});

// Server-rendered so crawlers (and no-JS visitors) get real listing links;
// the interactive explorer above loads the full catalog client-side.
const popularListings = [...allListings]
  .sort((a, b) => b.stars - a.stars || Number(b.verified) - Number(a.verified) || a.slug.localeCompare(b.slug))
  .slice(0, 60);

export default function BrowsePage() {
  return (
    <>
      <BrowseExplorer />
      <div className="page-wrap">
        <section className="section">
          <SectionTitle
            eyebrow="Popular listings"
            title="Most-starred in the directory"
            description="The 60 listings with the most GitHub stars. Open one to see its install config, permissions and trust score."
          />
          <div className="category-list">
            {popularListings.map((listing) => (
              <Link className="chip" href={`/listing/${listing.slug}`} key={listing.slug}>
                {listing.name}
                <span className="chip-count">{count(listing.stars)}★</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
