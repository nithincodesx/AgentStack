"use client";

// HERO: The live trust meter turns the directory's invisible verification work into a visible instrument.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDownRight, ArrowUpRight, Search, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { allListings, categories, listings } from "@/data/listings";
import { ListingCard } from "@/components/listing-card";
import Phase3Showcase from "@/components/phase3-showcase";
import { SectionTitle } from "@/components/section-title";
import { freeApiStats } from "@/data/free-apis";
import { formatStars, videoSkillStats } from "@/data/video-skills";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const testedCount = allListings.filter((listing) => listing.verified).length;
  const averageTrust = Math.round(allListings.reduce((sum, listing) => sum + listing.trustScore, 0) / allListings.length);
  const featured = listings.filter((listing) => listing.verified).slice(0, 6);
  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(`/browse${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
  }

  return (
    <div className="page-wrap">
      <section className="hero">
        <div className="hero-grid">
          <div>
            <span className="eyebrow">The trusted agent tools index</span>
            <h1>Give your agent<br />the <span>right tools.</span></h1>
            <p className="hero-copy">Every MCP server and Agent Skill. Tested. Scored. One-click install for your tool.</p>
            <form className="hero-actions" onSubmit={search}>
              <label className="search-box">
                <Search aria-hidden="true" />
                <input aria-label="Search servers and skills" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search servers, skills, or a task…" />
                <span className="search-hint">Enter ↵</span>
              </label>
            </form>
            <div className="hero-actions">
              <Link className="button button-primary" href="/browse">Explore the directory <ArrowUpRight aria-hidden="true" /></Link>
              <Link className="button" href="/checker"><ShieldCheck aria-hidden="true" /> Check a skill</Link>
            </div>
          </div>
          <aside className="hero-aside" aria-label="Directory trust score">
            <div className="aside-label">Average trust score</div>
            <div className="live-score">{averageTrust}<span> / 100</span></div>
            <div className="score-track"><span /></div>
            <div className="aside-foot">Scored with transparent, static checks. No AI API required.</div>
          </aside>
        </div>
      </section>

      <section className="stats-strip" aria-label="Directory statistics">
        <div className="stat-cell"><div className="stat-value">{allListings.length}</div><div className="stat-label">Tools in the index</div></div>
        <div className="stat-cell"><div className="stat-value">{testedCount}</div><div className="stat-label">Verified listings</div></div>
        <div className="stat-cell"><div className="stat-value">{averageTrust}<span style={{ color: "var(--muted)", fontSize: 13 }}> / 100</span></div><div className="stat-label">Average trust score</div></div>
      </section>

      <section className="section">
        <SectionTitle eyebrow="Find your workflow" title="Browse by category" description="A practical index, grouped around what you're building." />
        <div className="category-list">{categories.map((category) => <Link className="chip" href={`/browse?category=${encodeURIComponent(category)}`} key={category}>{category}<span className="chip-count">{allListings.filter((listing) => listing.category === category).length}</span></Link>)}</div>
      </section>

      <section className="section">
        <SectionTitle eyebrow="Human-reviewed, machine-checked" title="A good place to start" description="Popular tools with a verified listing and a clear permission profile." href="/browse?verified=true" linkLabel="All verified tools" />
        <div className="listing-grid">{featured.map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div>
      </section>

      <Phase3Showcase />

      <section className="cta-band">
        <div><span className="eyebrow">Free APIs</span><h2>Every free way to run a model.</h2><p>{freeApiStats.freeTiers} verified free tiers + {freeApiStats.trials} trial credits, {freeApiStats.notFree} popular providers labelled not free, {freeApiStats.freeModels} models indexed, {freeApiStats.noCard} needing no credit card — checked against official docs, limits and signup friction compared.</p></div>
        <Link className="button button-primary" href="/free-apis">Compare free tiers <ArrowUpRight aria-hidden="true" /></Link>
        <span className="cta-symbol" aria-hidden="true">⌁</span>
      </section>

      <section className="cta-band">
        <div><span className="eyebrow">Video Skills</span><h2>Teach your agent to make video.</h2><p>{videoSkillStats.skills} skills for motion graphics, editing, Shorts and AI video prompts — {formatStars(videoSkillStats.totalStars)} combined GitHub stars, ranked and grouped.</p></div>
        <Link className="button button-primary" href="/video-skills">Browse video skills <ArrowUpRight aria-hidden="true" /></Link>
        <span className="cta-symbol" aria-hidden="true">⌁</span>
      </section>

      <section className="cta-band">
        <div><span className="eyebrow">Before you install</span><h2>Test a skill before you trust it.</h2><p>Scan a SKILL.md, inspect its scripts, and get line-by-line findings — in your browser.</p></div>
        <Link className="button button-primary" href="/checker">Open the security checker <ArrowDownRight aria-hidden="true" /></Link>
        <span className="cta-symbol" aria-hidden="true">⌁</span>
      </section>
    </div>
  );
}
