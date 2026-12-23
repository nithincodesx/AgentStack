"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layers3, Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/browse", label: "Browse" },
  { href: "/stacks", label: "Stacks" },
  { href: "/converter", label: "Converter" },
  { href: "/trending", label: "Trending" },
  { href: "/free-apis", label: "Free APIs" },
  { href: "/video-skills", label: "Video Skills" },
  { href: "/checker", label: "Security checker", checker: true },
  { href: "/mcp-server", label: "MCP server" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="AgentStack home">
            <span className="brand-mark"><Layers3 aria-hidden="true" /></span>
            <span className="brand-copy"><span className="brand-wordmark">agent<em>stack</em></span><small>by nithincodes</small></span>
          </Link>
          <nav className={`nav-links${menuOpen ? " open" : ""}`} aria-label="Main navigation">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={pathname === link.href || pathname.startsWith(`${link.href}/`) ? "page" : undefined} className={link.checker ? "nav-check" : ""} onClick={() => setMenuOpen(false)}>
                {link.checker && <ShieldCheck className="checker-shield" size={15} aria-hidden="true" />} {link.label}
              </Link>
            ))}
          </nav>
          <Link href="/submit" className="header-cta">Submit a tool <span aria-hidden="true">↗</span></Link>
          <button type="button" className="mobile-menu" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="site-main">{children}</main>
      <footer className="site-footer">
        <div className="footer-inner">
          <span>AgentStack — tools for agents, without the guesswork.</span>
          <div className="footer-links"><Link href="/checker">Check a skill</Link><Link href="/docs/api">Checker API</Link><Link href="/github-action">GitHub Action</Link><Link href="/mcp-server">MCP server</Link><Link href="/widget">Widget</Link><Link href="/trending">Trending</Link><Link href="/free-apis">Free APIs</Link><Link href="/video-skills">Video Skills</Link><Link href="/submit">Submit listing</Link></div>
        </div>
      </footer>
    </>
  );
}
