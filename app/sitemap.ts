import type { MetadataRoute } from "next";
import { sitemapChunk, sitemapChunkCount } from "@/lib/sitemap-entries";

// Chunked sitemap over the deduplicated, indexable-only URL set
// (see lib/sitemap-entries.ts). The /sitemap.xml index route derives its
// chunk list from the same helper, so index and chunks always agree.
export function generateSitemaps() {
  return Array.from({ length: sitemapChunkCount() }, (_, id) => ({ id }));
}

export default function sitemap({ id }: { id: number }): MetadataRoute.Sitemap {
  return sitemapChunk(id);
}
