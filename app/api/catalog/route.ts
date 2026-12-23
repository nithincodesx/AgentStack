import { NextResponse } from "next/server";
import { allListings } from "@/data/listings";

/**
 * Slim catalog index for client-side browse/stacks. The full catalog is
 * thousands of listings — shipping it inside the JS bundle would be several
 * MB, so clients fetch this cached JSON instead.
 */
export const dynamic = "force-static";

export function GET() {
  const slim = allListings.map((l) => ({
    id: l.id, slug: l.slug, name: l.name, description: l.description, type: l.type,
    category: l.category, tags: l.tags, githubUrl: l.githubUrl, author: l.author,
    stars: l.stars, trustScore: l.trustScore, verified: l.verified,
    ...(l.official ? { official: true } : {}),
    ...(l.iconUrl ? { iconUrl: l.iconUrl } : {}),
    compatibleTools: l.compatibleTools,
    install: l.install.npmPackage ? { npmPackage: l.install.npmPackage, repoUrl: l.install.repoUrl } : { repoUrl: l.install.repoUrl },
    requiredEnvVars: l.requiredEnvVars, permissions: l.permissions,
    toolsExposed: [] as string[], lastTested: l.lastTested,
  }));
  return NextResponse.json(slim, {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
  });
}
