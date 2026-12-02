import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Star } from "lucide-react";
import type { Listing } from "@/data/listings";

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link href={`/listing/${listing.slug}`} className="listing-card">
      <div className="card-top">
        <span className={`type-label${listing.type === "skill" ? " skill" : ""}`}>{listing.type === "mcp" ? "MCP server" : "Agent skill"}</span>
        {listing.verified && <span className="verified"><BadgeCheck aria-hidden="true" /> Tested</span>}
      </div>
      <h3>{listing.name} <ArrowUpRight size={14} aria-hidden="true" /></h3>
      <p>{listing.description}</p>
      <div className="card-tags">{listing.tags.slice(0, 3).map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
      <div className="tool-line">Works with <strong>Copilot · Cursor · Claude · Codex · Windsurf</strong></div>
      <div className="card-bottom">
        <div className="card-meta"><span><Star aria-hidden="true" />{listing.stars.toLocaleString()}</span><span>{listing.category}</span></div>
        <span className="trust-pill">{listing.trustScore}</span>
      </div>
    </Link>
  );
}
