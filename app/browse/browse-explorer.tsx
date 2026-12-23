"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { categories, toolLabels, type Listing, type ListingType, type ToolId } from "@/lib/listing-types";
import { ListingCard } from "@/components/listing-card";

export default function BrowseExplorer() {
  const [query, setQuery] = useState("");
  const [tool, setTool] = useState<ToolId | "">("");
  const [type, setType] = useState<ListingType | "">("");
  const [category, setCategory] = useState("");
  const [minimum, setMinimum] = useState(0);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState("stars");
  const [visible, setVisible] = useState(60);
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/catalog")
      .then((r) => r.json())
      .then((data: Listing[]) => { if (!cancelled) { setAllListings(data); setLoading(false); } })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get("q") ?? "");
    setCategory(params.get("category") ?? "");
    const typeParam = params.get("type");
    if (typeParam === "mcp" || typeParam === "skill" || typeParam === "plugin") setType(typeParam);
    setVerifiedOnly(params.get("verified") === "true");
  }, []);

  useEffect(() => { setVisible(60); }, [category, minimum, query, sort, tool, type, verifiedOnly]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const listing of allListings) counts.set(listing.category, (counts.get(listing.category) ?? 0) + 1);
    return counts;
  }, [allListings]);
  const typeCounts = useMemo(() => {
    const counts = { mcp: 0, skill: 0, plugin: 0 };
    for (const listing of allListings) counts[listing.type]++;
    return counts;
  }, [allListings]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const result = allListings.filter((listing) => {
      const matchesQuery = !needle || [listing.name, listing.description, listing.category, ...listing.tags].join(" ").toLowerCase().includes(needle);
      return matchesQuery && (!tool || listing.compatibleTools.includes(tool)) && (!type || listing.type === type) && (!category || listing.category === category) && listing.trustScore >= minimum && (!verifiedOnly || listing.verified);
    });
    return result.sort((a, b) => sort === "stars" ? b.stars - a.stars : sort === "name" ? a.name.localeCompare(b.name) : b.trustScore - a.trustScore);
  }, [allListings, category, minimum, query, sort, tool, type, verifiedOnly]);

  return (
    <div className="page-wrap">
      <header className="page-head">
        <span className="eyebrow">Directory / all tools</span>
        <h1>Browse the stack.</h1>
        <p>Start with your tool. Find MCP servers, agent skills and Claude Code plugins that fit the job, then inspect exactly what they can access.</p>
      </header>
      <section aria-label="Filter directory">
        <div className="filter-row">
          <span className="filter-label"><span aria-hidden="true">⌁</span> Start with your tool</span>
          {(["copilot", "cursor", "claude-code", "codex", "windsurf"] as ToolId[]).map((id) => <button className={`chip${tool === id ? " active" : ""}`} key={id} type="button" aria-pressed={tool === id} onClick={() => setTool(tool === id ? "" : id)}>{toolLabels[id]}</button>)}
          <button type="button" className={`chip${!tool ? " active" : ""}`} aria-pressed={!tool} onClick={() => setTool("")}>All tools</button>
        </div>
        <div className="browse-toolbar">
          <label className="search-box"><Search aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, task, or tag" aria-label="Search listings" /></label>
          <label><span className="sr-only">Type</span><select className="select" value={type} onChange={(event) => setType(event.target.value as ListingType | "")}><option value="">All types</option><option value="mcp">MCP servers</option><option value="skill">Agent skills</option><option value="plugin">Claude Code plugins</option></select></label>
          <label><span className="sr-only">Sort</span><select className="select" value={sort} onChange={(event) => setSort(event.target.value)}><option value="trust">Sort: trust score</option><option value="stars">Sort: stars</option><option value="name">Sort: name</option></select></label>
        </div>
        <div className="filter-row" aria-label="Filter by category">
          <button type="button" className={`chip${!category ? " active" : ""}`} aria-pressed={!category} onClick={() => setCategory("")}>All categories<span className="chip-count">{allListings.length}</span></button>
          {categories.map((item) => <button key={item} type="button" className={`chip${category === item ? " active" : ""}`} aria-pressed={category === item} onClick={() => setCategory(category === item ? "" : item)}>{item}<span className="chip-count">{categoryCounts.get(item) ?? 0}</span></button>)}
        </div>
        <div className="filter-row">
          <span className="filter-label"><SlidersHorizontal size={13} aria-hidden="true" /> Trust score</span>
          <span className="filter-label" style={{ marginLeft: 10 }}>Minimum trust</span>
          {[0, 70, 80, 90].map((score) => <button key={score} className={`chip${minimum === score ? " active" : ""}`} type="button" aria-pressed={minimum === score} onClick={() => setMinimum(score)}>{score === 0 ? "Any" : `${score}+`}</button>)}
          <button type="button" className={`chip${verifiedOnly ? " active" : ""}`} aria-pressed={verifiedOnly} onClick={() => setVerifiedOnly(!verifiedOnly)}>Verified only</button>
        </div>
      </section>
      <p className="results-label">{loading ? "Loading catalog… " : ""}{filtered.length.toLocaleString()} {filtered.length === 1 ? "listing" : "listings"} match your filters · {allListings.length.toLocaleString()} total ({typeCounts.mcp.toLocaleString()} MCP · {typeCounts.skill.toLocaleString()} skills · {typeCounts.plugin.toLocaleString()} plugins)</p>
      {filtered.length ? <div className="listing-grid">{filtered.slice(0, visible).map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div> : <div className="empty-state"><h2>No tools found</h2><p>Clear a filter or try a broader search.</p><button className="button" onClick={() => { setQuery(""); setTool(""); setType(""); setCategory(""); setMinimum(0); setVerifiedOnly(false); }}>Clear all filters</button><p><Link className="text-link" href="/submit">Can't find a tool? Suggest a listing.</Link></p></div>}
      {visible < filtered.length && <div className="load-more"><button type="button" className="button" onClick={() => setVisible((v) => v + 60)}>Load more ({(filtered.length - visible).toLocaleString()} remaining)</button></div>}
    </div>
  );
}
