import type { Metadata } from "next";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { ListingIcon } from "@/components/listing-icon";
import { allListings, getListing, typeLabels } from "@/data/listings";
import { mostCheckedSkills, reportWeekOf, stackAdds } from "@/data/trending";
import { analyzeSkill } from "@/lib/checker/analyze";
import { maliciousFixture, riskyFixture } from "@/lib/checker/fixtures";

export const metadata: Metadata = pageMetadata({
  title: "Trending MCP Servers & Agent Skills",
  description: "Explore popular skill checks, highest-trust MCP servers and Agent Skills, stack favorites, and risky skills flagged by AgentStack.",
  path: "/trending",
});

function TrendList({ entries, metric }: { entries: { slug: string; value: number }[]; metric: string }) {
  return <ol className="trend-list">
    {entries.map((entry, index) => {
      const listing = getListing(entry.slug);
      return <li key={entry.slug}>
        <span className="trend-rank">{String(index + 1).padStart(2, "0")}</span>
        {listing ? <ListingIcon listing={listing} size={26} /> : <span />}
        <div className="trend-copy">
          {listing ? <Link href={`/listing/${listing.slug}`}>{listing.name}</Link> : <strong>{entry.slug}</strong>}
          <span>{listing ? typeLabels[listing.type] : ""}{listing ? ` · trust ${listing.trustScore}` : ""}</span>
        </div>
        <strong className="trend-metric">{entry.value.toLocaleString()} <small>{metric}</small></strong>
      </li>;
    })}
  </ol>;
}

export default function TrendingPage() {
  const topTrust = [...allListings].sort((a, b) => b.trustScore - a.trustScore || a.name.localeCompare(b.name)).slice(0, 6);
  const malicious = analyzeSkill(maliciousFixture);
  const risky = analyzeSkill(riskyFixture);
  const riskyListings = [...allListings].filter((listing) => listing.trustScore < 60).sort((a, b) => a.trustScore - b.trustScore).slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Highest trust score listings on AgentStack",
    itemListElement: topTrust.map((listing, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: listing.name,
      url: `${SITE_URL}/listing/${listing.slug}`,
    })),
  };

  return <main className="page-wrap">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <header className="page-head">
      <p className="eyebrow">Discovery · Week of {reportWeekOf}</p>
      <h1>Trending</h1>
      <p>What people are checking, adding, and choosing across the AgentStack catalog.</p>
    </header>
    <div className="trend-grid">
      <section className="panel trend-panel">
        <p className="eyebrow">Seeded weekly sample</p>
        <h2>Most-checked skills</h2>
        <TrendList entries={mostCheckedSkills.map(({ slug, checks }) => ({ slug, value: checks }))} metric="checks" />
      </section>
      <section className="panel trend-panel">
        <p className="eyebrow">Catalog score</p>
        <h2>Highest trust scores</h2>
        <ol className="trend-list">
          {topTrust.map((listing, index) => <li key={listing.id}>
            <span className="trend-rank">{String(index + 1).padStart(2, "0")}</span>
            <ListingIcon listing={listing} size={26} />
            <div className="trend-copy"><Link href={`/listing/${listing.slug}`}>{listing.name}</Link><span>{typeLabels[listing.type]}</span></div>
            <strong className="trend-metric">{listing.trustScore}<small> / 100</small></strong>
          </li>)}
        </ol>
      </section>
      <section className="panel trend-panel">
        <p className="eyebrow">Seeded local stack aggregates</p>
        <h2>Most-added to stacks</h2>
        <TrendList entries={stackAdds.map(({ slug, additions }) => ({ slug, value: additions }))} metric="adds" />
      </section>
      <section className="panel trend-panel">
        <p className="eyebrow">Use caution</p>
        <h2>Riskiest skills found</h2>
        <ol className="trend-list">
          <li><span className="trend-rank">!!</span><span /><div className="trend-copy"><Link href="/checker">Malicious demo fixture</Link><span>Remote execution, data access, and hidden instructions</span></div><strong className="trend-risk">{malicious.score}<small> / 100</small></strong></li>
          <li><span className="trend-rank">!</span><span /><div className="trend-copy"><Link href="/checker">Risky setup demo fixture</Link><span>Unpinned package and unrestricted shell</span></div><strong className="trend-risk">{risky.score}<small> / 100</small></strong></li>
          {riskyListings.map((listing) => <li key={listing.id}><span className="trend-rank">!</span><ListingIcon listing={listing} size={26} /><div className="trend-copy"><Link href={`/listing/${listing.slug}`}>{listing.name}</Link><span>Imported catalog entry · verify upstream source</span></div><strong className="trend-risk">{listing.trustScore}<small> / 100</small></strong></li>)}
        </ol>
      </section>
    </div>
    <p className="trend-disclaimer">Usage and stack counts are seeded example aggregates for this release, not measured user telemetry. Imported trust scores use a transparent stars/recency/license/official formula, not safety certifications.</p>
    <section className="section">
      <div className="section-heading"><div><p className="eyebrow">Start with the index</p><h2>Explore trusted listings</h2></div><Link className="text-link" href="/browse">Browse all listings ↗</Link></div>
      <div className="listing-grid">{topTrust.slice(0, 3).map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div>
    </section>
  </main>;
}
