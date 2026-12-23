// HERO: The live trust meter turns the directory's invisible verification work into a visible instrument.
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { HeroSearch } from "@/components/hero-search";
import { allListings, categories, listings, typeLabels, type Listing } from "@/data/listings";
import { ListingIcon } from "@/components/listing-icon";
import { ListingCard } from "@/components/listing-card";
import { AvatarMarquee } from "@/components/avatar-marquee";
import { NumberTicker } from "@/components/number-ticker";
import { HeroBeam, type BeamTool } from "@/components/hero-beam";
import { BentoFeatures } from "@/components/bento-features";
import { SectionTitle } from "@/components/section-title";
import { freeApiStats } from "@/data/free-apis";
import { formatStars, videoSkillStats } from "@/data/video-skills";
import { pageMetadata, SITE_URL } from "@/lib/seo";

const catalogCount = allListings.length.toLocaleString("en-US");

export const metadata = pageMetadata({
  title: `${catalogCount} MCP Servers, Agent Skills & Claude Code Plugins · AgentStack`,
  description: `Browse ${catalogCount} MCP servers, Agent Skills and Claude Code plugins — indexed and trust-scored, with install configs, permissions and a free SKILL.md security checker.`,
  path: "/",
  absoluteTitle: true,
});


function formatCount(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1).replace(/\.0$/, "")}k` : String(value);
}

function RankPanel({ eyebrow, title, note, entries }: { eyebrow: string; title: string; note: string; entries: { slug: string; name: string; meta: string; metric: string; unit: string; listing: Listing }[] }) {
  return (
    <section className="panel trend-panel">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <ol className="trend-list">
        {entries.map((entry, index) => (
          <li key={entry.slug}>
            <span className="trend-rank">{String(index + 1).padStart(2, "0")}</span><ListingIcon listing={entry.listing} size={26} eager />
            <div className="trend-copy"><Link href={`/listing/${entry.slug}`}>{entry.name}</Link><span>{entry.meta}</span></div>
            <strong className="trend-metric">{entry.metric}<small> {entry.unit}</small></strong>
          </li>
        ))}
      </ol>
      <p className="rank-note">{note}</p>
    </section>
  );
}

const homeFaqs = [
  { q: "What is an MCP server?", a: "Model Context Protocol (MCP) servers give AI agents extra tools — search, databases, browsers, APIs — through one standard interface. Your agent calls the server's tools instead of you pasting data in by hand." },
  { q: "What is an Agent Skill?", a: "A skill is a reusable instruction set (a SKILL.md file, sometimes with scripts) that teaches an agent how to do a specific task well — reviewing PRs, processing PDFs, making videos. Install it once and the agent loads it when the task comes up." },
  { q: "How does the trust score work?", a: "Imported listings use a transparent formula: GitHub stars (log scale, up to 40), recent activity (up to 20), an SPDX license (10), official MCP Registry listing (15), and description/topic completeness (up to 15). Curated listings are editorial estimates. Verified means curated or official-registry — a score is a starting point, not a safety certification." },
  { q: "How does the security checker work?", a: "Paste or upload a SKILL.md and the checker scans it line by line in your browser — shell commands, network calls, credential access, hidden instructions — then reports findings with severities. No AI API is called and nothing leaves your machine." },
  { q: "Is AgentStack free?", a: "Yes. Browsing, install configs, the checker, Free APIs and Video Skills are all free. The tools listed are open source; some connect to services that have their own pricing." },
];

export default function HomePage() {
  const testedCount = allListings.filter((listing) => listing.verified).length;
  const averageTrust = Math.round(allListings.reduce((sum, listing) => sum + listing.trustScore, 0) / allListings.length);
  const featured = listings.filter((listing) => listing.verified).slice(0, 6);
  const categoryCounts = new Map<string, number>();
  for (const listing of allListings) categoryCounts.set(listing.category, (categoryCounts.get(listing.category) ?? 0) + 1);
  const highestTrust = [...allListings].sort((a, b) => b.trustScore - a.trustScore || b.stars - a.stars).slice(0, 6);
  const seenRepos = new Set<string>();
  const popular = [...allListings].sort((a, b) => b.stars - a.stars).filter((listing) => {
    const repo = listing.install.repoUrl.replace(/\/$/, "");
    if (seenRepos.has(repo)) return false;
    seenRepos.add(repo);
    return listing.stars > 0;
  }).slice(0, 6);
  const recentlyChecked = [...allListings].sort((a, b) => b.lastTested.localeCompare(a.lastTested) || b.trustScore - a.trustScore).slice(0, 6);

  const byStars = [...allListings].sort((a, b) => b.stars - a.stars);
  const seenMarqueeRepos = new Set<string>();
  const marqueeListings = byStars.filter((listing) => {
    const repo = listing.install.repoUrl.replace(/\/$/, "");
    if (seenMarqueeRepos.has(repo) || listing.stars <= 0) return false;
    seenMarqueeRepos.add(repo);
    return true;
  }).slice(0, 24);
  // Approved hero beam 12: display name + icon owner fixed, score/slug live from catalog.
  const beamTool = (name: string, owner: string, slug: string, fallbackScore: number): BeamTool => {
    const listing = allListings.find((entry) => entry.slug === slug);
    return { name, owner, slug: listing?.slug, score: listing?.trustScore ?? fallbackScore };
  };
  const beamLeft = [
    beamTool("GitHub MCP", "github", "github-mcp-server", 92),
    beamTool("Brave Search", "brave", "brave-search-mcp-server", 84),
    beamTool("Cloudflare", "cloudflare", "mcp-server-cloudflare", 83),
    beamTool("n8n", "n8n-io", "n8n", 75),
    beamTool("Azure DevOps", "microsoft", "azure-devops-mcp", 85),
    beamTool("pgEdge PG", "pgEdge", "pgedge-postgres-mcp", 79),
  ];
  const beamRight = [
    beamTool("Google MCP", "google", "mcp-toolbox", 92),
    beamTool("Terraform", "hashicorp", "terraform-mcp-server", 84),
    beamTool("Grafana", "grafana", "mcp-grafana", 83),
    beamTool("Claude", "anthropics", "claude-plugins-official", 81),
    beamTool("Vercel", "vercel", "next-devtools-mcp", 79),
    beamTool("Figma", "figma", "mcp-server-guide", 73),
  ];


  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "Highest trust score listings on AgentStack",
        itemListElement: highestTrust.map((listing, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: listing.name,
          url: `${SITE_URL}/listing/${listing.slug}`,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: homeFaqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  };

  return (
    <div className="page-wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div className="hero-grid">
          <div>
            <span className="eyebrow">The trusted agent tools index</span>
            <h1>Give your agent<br />the <span>right tools.</span></h1>
            <p className="hero-copy">Every MCP server, Agent Skill and Claude Code plugin worth installing — official listings and 100+ star repos, scored and indexed.</p>
            <HeroSearch />
            <div className="hero-actions">
              <Link className="button button-primary shimmer-button" href="/browse">Explore the directory <ArrowUpRight aria-hidden="true" /></Link>
              <Link className="button" href="/checker"><ShieldCheck aria-hidden="true" /> Check a skill</Link>
            </div>
          </div>
          <HeroBeam count={allListings.length} leftTools={beamLeft} rightTools={beamRight} />
        </div>
      </section>

      <section className="stats-strip" aria-label="Directory statistics">
        <div className="stat-cell"><div className="stat-value"><NumberTicker value={allListings.length} /></div><div className="stat-label">Tools in the index</div></div>
        <div className="stat-cell"><div className="stat-value"><NumberTicker value={testedCount} duration={1300} /></div><div className="stat-label">Verified listings</div></div>
        <div className="stat-cell"><div className="stat-value"><NumberTicker value={averageTrust} duration={1100} /><span style={{ color: "var(--muted)", fontSize: 13 }}> / 100</span></div><div className="stat-label">Average trust score</div></div>
      </section>

      <AvatarMarquee listings={marqueeListings} />

      <section className="section">
        <SectionTitle eyebrow="Find your workflow" title="Browse by category" description="A practical index, grouped around what you're building." />
        <div className="category-list">{categories.map((category) => <Link className="chip" href={`/browse?category=${encodeURIComponent(category)}`} key={category}>{category}<span className="chip-count">{categoryCounts.get(category) ?? 0}</span></Link>)}</div>
      </section>


      <section className="section">
        <SectionTitle eyebrow="Human-reviewed, machine-checked" title="A good place to start" description="Popular tools with a verified listing and a clear permission profile." href="/browse?verified=true" linkLabel="All verified tools" />
        <div className="listing-grid">{featured.map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div>
      </section>


      <section className="section">
        <SectionTitle eyebrow="Ranked by real signals" title="Top of the index" description="Highest trust scores, most-starred repos, and the listings checked most recently — computed from catalog data, no invented install counts." />
        <div className="rank-grid">
          <RankPanel eyebrow="Catalog score" title="Highest trust score" note="Static checks + editorial review. Not a safety certification." entries={highestTrust.map((listing) => ({ slug: listing.slug, name: listing.name, meta: `${typeLabels[listing.type]} · ${listing.category}`, metric: String(listing.trustScore), unit: "/ 100", listing }))} />
          <RankPanel eyebrow="GitHub stars" title="Popular on GitHub" note="Repo stars from the catalog snapshot, one entry per repo." entries={popular.map((listing) => ({ slug: listing.slug, name: listing.name, meta: `${listing.author} · trust ${listing.trustScore}`, metric: formatCount(listing.stars), unit: "stars", listing }))} />
          <RankPanel eyebrow="Freshness" title="Recently indexed" note="Sorted by catalog index date, then trust score. Indexed, not manually tested." entries={recentlyChecked.map((listing) => ({ slug: listing.slug, name: listing.name, meta: `${typeLabels[listing.type]} · trust ${listing.trustScore}`, metric: listing.lastTested, unit: "", listing }))} />
        </div>
      </section>

      <section className="section">
        <SectionTitle eyebrow="One index, every workflow" title="Everything AgentStack does" description="Directory, checker, free models, video skills and the tools to move between editors — all free." />
        <BentoFeatures catalogCount={allListings.length} freeProviders={freeApiStats.providers} freeTiers={freeApiStats.freeTiers} videoSkills={videoSkillStats.skills} videoStars={formatStars(videoSkillStats.totalStars)} />
      </section>

      <section className="section">
        <SectionTitle eyebrow="Questions" title="Before you install anything" />
        <div className="fa-faq-list">
          {homeFaqs.map((faq) => <details className="fa-faq-item" key={faq.q}><summary>{faq.q}</summary><p>{faq.a}</p></details>)}
        </div>
      </section>
    </div>
  );
}