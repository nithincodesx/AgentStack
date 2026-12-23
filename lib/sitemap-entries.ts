import type { MetadataRoute } from "next";
import { allListings } from "@/data/listings";
import { freeApiProviders } from "@/data/free-apis";
import { videoSkills } from "@/data/video-skills";
import { isIndexableListing, SITE_URL } from "@/lib/seo";

export const SITEMAP_CHUNK_SIZE = 10000;

function validDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/**
 * Every sitemap URL exactly once, in a stable order. Deduplication is by
 * full URL (first occurrence wins) across static routes, Free API and
 * Video Skill detail pages, and listings — so chunks can never overlap
 * or repeat a URL. Only indexable listings are included (N7 tail is
 * noindex and stays out); priority is tiered by quality signal and
 * lastModified comes from real catalog dates (repo pushedAt, else the
 * catalog index date in lastTested).
 */
export function sitemapEntries(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/browse`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/free-apis`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/video-skills`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/checker`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/mcp-server`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/trending`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/docs/api`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/github-action`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/stacks`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/converter`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/submit`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/widget`, changeFrequency: "monthly", priority: 0.5 },
    ...freeApiProviders.map((provider) => ({
      url: `${SITE_URL}/free-apis/${provider.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...videoSkills.map((skill) => ({
      url: `${SITE_URL}/video-skills/${skill.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...allListings.filter(isIndexableListing).map((listing) => ({
      url: `${SITE_URL}/listing/${listing.slug}`,
      changeFrequency: "weekly" as const,
      priority: listing.verified || listing.stars >= 1000 ? 0.8 : listing.stars >= 100 ? 0.6 : 0.3,
      lastModified: validDate(listing.pushedAt) ?? validDate(listing.lastTested),
    })),
  ];
  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}

export function sitemapChunkCount(): number {
  return Math.max(1, Math.ceil(sitemapEntries().length / SITEMAP_CHUNK_SIZE));
}

export function sitemapChunk(id: number): MetadataRoute.Sitemap {
  const chunkId = Number(id);
  if (!Number.isInteger(chunkId) || chunkId < 0) return [];
  return sitemapEntries().slice(chunkId * SITEMAP_CHUNK_SIZE, (chunkId + 1) * SITEMAP_CHUNK_SIZE);
}
