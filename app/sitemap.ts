import type { MetadataRoute } from "next";
import { allListings } from "@/data/listings";
import { freeApiProviders } from "@/data/free-apis";
import { videoSkills } from "@/data/video-skills";

const base = "https://agent-stack-orpin.vercel.app";
const CHUNK = 10000;

// Catalog is thousands of listings: split into sitemap chunks of 10k URLs.
export function generateSitemaps() {
  const chunks = Math.max(1, Math.ceil(allListings.length / CHUNK));
  return Array.from({ length: chunks }, (_, id) => ({ id }));
}

export default function sitemap({ id }: { id: number }): MetadataRoute.Sitemap {
  const listings = allListings
    .slice(id * CHUNK, (id + 1) * CHUNK)
    .map((listing) => ({ url: `${base}/listing/${listing.slug}`, changeFrequency: "weekly" as const, priority: 0.7 }));
  if (id > 0) return listings;
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/browse`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/stacks`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/checker`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/converter`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/submit`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/docs/api`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/github-action`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/mcp-server`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/trending`, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/free-apis`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/video-skills`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/widget`, changeFrequency: "monthly", priority: 0.5 },
    ...freeApiProviders.map((provider) => ({ url: `${base}/free-apis/${provider.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...videoSkills.map((skill) => ({ url: `${base}/video-skills/${skill.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...listings,
  ];
}
