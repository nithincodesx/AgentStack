import type { Metadata } from "next";
import { typeLabels, type Listing } from "@/lib/listing-types";

export const SITE_URL = "https://agent-stack-orpin.vercel.app";
export const SOCIAL_IMAGE = {
  url: "/social-card.png",
  width: 1200,
  height: 630,
  alt: "AgentStack: MCP servers, Agent Skills and Claude Code plugins, indexed and trust-scored",
};

/**
 * Self-canonical metadata for a static route: canonical, og:url and the
 * twitter card all point at the route itself (never inherited from "/").
 * `title` still goes through the layout template ("%s · AgentStack")
 * unless `absoluteTitle` is set.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
}): Metadata {
  const ogTitle = absoluteTitle || title.endsWith("AgentStack") ? title : `${title} · AgentStack`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: ogTitle,
      description,
      url: path,
      siteName: "AgentStack",
      type: "website",
      images: [SOCIAL_IMAGE],
    },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [SOCIAL_IMAGE.url] },
  };
}

/**
 * Indexation tier (N7): only listings with a real quality signal are
 * submitted for indexing — verified (curated / official-registry reviewed)
 * or a repo with 100+ GitHub stars. On the 2026-12-23 catalog that is
 * 6,849 of 23,459 listings; the long tail stays reachable and linked but
 * is noindex,follow and excluded from the sitemap until enriched.
 */
export function isIndexableListing(listing: Listing): boolean {
  return listing.verified || listing.stars >= 100;
}

/** Strip URLs, markdown link/image syntax, HTML and excess whitespace. */
export function cleanListingDescription(raw: string): string {
  return raw
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/www\.\S+/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~|]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim()
    .replace(/^[-–—:;,. ]+/, "")
    .trim();
}

function truncateAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.5 ? cut.slice(0, lastSpace) : cut).replace(/[\s.,;:!?-]+$/, "")}…`;
}

/**
 * Meta description built from catalog data (type, category, trust score,
 * stars, install availability) plus the cleaned upstream description.
 * Unique per listing and capped at 160 characters.
 */
export function listingMetaDescription(listing: Listing): string {
  const installAvailable =
    listing.type === "skill" ||
    listing.type === "plugin" ||
    Boolean(listing.install.command || listing.install.npmPackage);
  const facts = [
    `Trust score ${listing.trustScore}/100`,
    listing.stars > 0 ? `${listing.stars.toLocaleString("en-US")} GitHub stars` : null,
    listing.verified ? "verified listing" : listing.official ? "official MCP Registry listing" : null,
    installAvailable ? "install config included" : "install via the upstream repo",
  ]
    .filter(Boolean)
    .join(" · ");
  const core = `${listing.name} — ${typeLabels[listing.type]} in ${listing.category}. ${facts}.`;
  const cleaned = cleanListingDescription(listing.description);
  if (!cleaned) return truncateAtWord(core, 160);
  const room = 160 - core.length - 1;
  if (room < 24) return truncateAtWord(core, 160);
  return `${core} ${truncateAtWord(cleaned, room)}`;
}

/**
 * Deterministic related listings: same category + type first, then same
 * type, then same category. Verified and high-trust listings rank first;
 * slug breaks ties so the output is stable across builds.
 */
export function relatedListings(all: Listing[], listing: Listing, limit = 9): Listing[] {
  const rank = (a: Listing, b: Listing) =>
    Number(b.verified) - Number(a.verified) ||
    b.trustScore - a.trustScore ||
    b.stars - a.stars ||
    a.slug.localeCompare(b.slug);
  const tiers = [
    (l: Listing) => l.category === listing.category && l.type === listing.type,
    (l: Listing) => l.type === listing.type,
    (l: Listing) => l.category === listing.category,
  ];
  const picked: Listing[] = [];
  const seen = new Set<string>([listing.slug]);
  for (const inTier of tiers) {
    if (picked.length >= limit) break;
    const candidates = all.filter((l) => inTier(l) && !seen.has(l.slug)).sort(rank);
    for (const candidate of candidates) {
      if (picked.length >= limit) break;
      seen.add(candidate.slug);
      picked.push(candidate);
    }
  }
  return picked;
}
