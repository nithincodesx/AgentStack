import { sitemapChunkCount } from "@/lib/sitemap-entries";
import { SITE_URL } from "@/lib/seo";

// Sitemap index: generateSitemaps() in app/sitemap.ts emits /sitemap/<id>.xml
// chunks but no /sitemap.xml index, which robots.txt points to. Chunk count
// comes from the same helper the chunks use, so they cannot disagree.
export const dynamic = "force-static";

export function GET() {
  const chunks = sitemapChunkCount();
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Array.from({ length: chunks }, (_, id) => `  <sitemap><loc>${SITE_URL}/sitemap/${id}.xml</loc></sitemap>`).join("\n")}\n</sitemapindex>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
}
