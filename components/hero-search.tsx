"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState } from "react";

export function HeroSearch() {
  const [query, setQuery] = useState("");
  const router = useRouter();
  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(`/browse${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
  }
  return (
    <form className="hero-actions" onSubmit={search}>
      <label className="search-box">
        <Search aria-hidden="true" />
        <input aria-label="Search servers and skills" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search servers, skills, plugins, or a task…" />
        <span className="search-hint">Enter ↵</span>
      </label>
    </form>
  );
}
