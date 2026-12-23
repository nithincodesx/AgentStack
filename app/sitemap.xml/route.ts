import { allListings } from "@/data/listings";

// Sitemap index: generateSitemaps() in app/sitemap.ts emits /sitemap/<id>.xml
// chunks but no /sitemap.xml index, which robots.txt points to.
export const dynamic = "force-static";

export function GET() {
  const base = "https://agent-stack-orpin.vercel.app";
  const chunks = Math.max(1, Math.ceil(allListings.length / 10000));
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Array.from({ length: chunks }, (_, id) => `  <sitemap><loc>${base}/sitemap/${id}.xml</loc></sitemap>`).join("\n")}\n</sitemapindex>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
}
