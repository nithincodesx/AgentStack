import { describe, expect, it } from "vitest";
import type { Listing } from "@/lib/listing-types";
import { cleanListingDescription, isIndexableListing, listingMetaDescription, relatedListings } from "@/lib/seo";

function listing(overrides: Partial<Listing>): Listing {
  return {
    id: "x", slug: "x", name: "X", description: "Does a useful thing.", type: "mcp",
    category: "Developer Tools", tags: [], githubUrl: "https://github.com/a/x", author: "a",
    stars: 0, toolsExposed: [], requiredEnvVars: [], permissions: [], compatibleTools: [],
    install: { repoUrl: "https://github.com/a/x" }, trustScore: 50, lastTested: "2026-12-23",
    verified: false, ...overrides,
  };
}

describe("isIndexableListing", () => {
  it("indexes verified or 100+ star listings only", () => {
    expect(isIndexableListing(listing({ verified: true }))).toBe(true);
    expect(isIndexableListing(listing({ stars: 100 }))).toBe(true);
    expect(isIndexableListing(listing({ stars: 99, official: true }))).toBe(false);
    expect(isIndexableListing(listing({}))).toBe(false);
  });
});

describe("listingMetaDescription", () => {
  it("strips URLs/whitespace and stays within 160 chars", () => {
    const meta = listingMetaDescription(listing({
      name: "rea", type: "skill", category: "Security & Testing", stars: 508219,
      trustScore: 97, verified: true,
      description: "Reverse engineer anything.   Discord:   https://discord.gg/reatools  and more text that keeps going well past any reasonable meta description length for a listing page.",
    }));
    expect(meta).not.toContain("http");
    expect(meta).not.toContain("  ");
    expect(meta.length).toBeLessThanOrEqual(160);
    expect(meta).toContain("Trust score 97/100");
    expect(meta).toContain("508,219 GitHub stars");
  });

  it("omits stars when zero and notes upstream install", () => {
    const meta = listingMetaDescription(listing({ description: "" }));
    expect(meta).not.toContain("stars");
    expect(meta).toContain("install via the upstream repo");
  });
});

describe("cleanListingDescription", () => {
  it("unwraps markdown links and drops images/html", () => {
    expect(cleanListingDescription("See [docs](https://x.dev) ![logo](https://x.dev/i.png) <b>now</b>"))
      .toBe("See docs now");
  });
});

describe("relatedListings", () => {
  it("prefers same category+type, verified/high-trust first, excludes self", () => {
    const self = listing({ slug: "self" });
    const all = [
      self,
      listing({ slug: "same-low", trustScore: 40 }),
      listing({ slug: "same-verified", trustScore: 60, verified: true }),
      listing({ slug: "other-type", type: "skill", trustScore: 99, verified: true }),
      listing({ slug: "other-cat", category: "Content", trustScore: 99, verified: true }),
    ];
    expect(relatedListings(all, self, 3).map((l) => l.slug))
      .toEqual(["same-verified", "same-low", "other-cat"]);
  });
});
