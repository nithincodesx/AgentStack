"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Github, Globe, Layers3, Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";

const REPO_URL = "https://github.com/nithincodesx/AgentStack";
const PROFILE_URL = "https://github.com/nithincodesx";
const PORTFOLIO_URL = "https://nithinkrishna.vercel.app";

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

const footerColumns: {
  title: string;
  links: { href: string; label: string; external?: boolean; github?: boolean; plain?: boolean }[];
}[] = [
  {
    title: "Directory",
    links: [
      { href: "/browse", label: "Browse" },
      { href: "/free-apis", label: "Free APIs" },
      { href: "/video-skills", label: "Video Skills" },
      { href: "/trending", label: "Trending" },
    ],
  },
  {
    title: "Tools",
    links: [
      { href: "/checker", label: "Security checker" },
      { href: "/stacks", label: "Stack Builder" },
      { href: "/converter", label: "Skill Converter" },
      { href: "/mcp-server", label: "MCP server" },
      { href: "/docs/api", label: "Checker API" },
      { href: "/widget", label: "Widget" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: REPO_URL, label: "AgentStack on GitHub", external: true, github: true },
      { href: "/github-action", label: "GitHub Action" },
      { href: "/llms.txt", label: "llms.txt", plain: true },
      { href: "/sitemap.xml", label: "Sitemap", plain: true },
      { href: "/submit", label: "Submit a tool" },
    ],
  },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const year = new Date().getFullYear();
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
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="nav-github" aria-label="AgentStack on GitHub" onClick={() => setMenuOpen(false)}>
              <Github className="github-mark" size={15} aria-hidden="true" /> GitHub
            </a>
          </nav>
          <Link href="/submit" className="header-cta">Submit a tool <span aria-hidden="true">↗</span></Link>
          <button type="button" className="mobile-menu" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="site-main">{children}</main>
      <footer className="site-footer">
        <div className="footer-inner footer-main">
          <div className="footer-brand">
            <Link className="brand" href="/" aria-label="AgentStack home">
              <span className="brand-mark"><Layers3 aria-hidden="true" /></span>
              <span className="brand-wordmark">agent<em>stack</em></span>
            </Link>
            <p>23,459 MCP servers, Agent Skills &amp; Claude Code plugins — trust-scored, one-click install.</p>
          </div>
          {footerColumns.map((column) => (
            <nav key={column.title} className="footer-col" aria-label={`Footer — ${column.title}`}>
              <h3>{column.title}</h3>
              <ul>
                {column.links.map((link) => (
                  <li key={link.href}>
                    {link.external ? (
                      <a href={link.href} target="_blank" rel="noreferrer">
                        {link.github && <Github className="footer-link-icon" size={14} aria-hidden="true" />}
                        {link.label}
                        <ArrowUpRight className="footer-link-ext" size={12} aria-hidden="true" />
                      </a>
                    ) : link.plain ? (
                      <a href={link.href}>{link.label}</a>
                    ) : (
                      <Link href={link.href}>{link.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="footer-bottom">
          <div className="footer-bottom-inner">
            <span>© {year} AgentStack</span>
            <div className="footer-credit">
              <span>Built by Nithinkrishna T D</span>
              <a href={PROFILE_URL} target="_blank" rel="noreferrer" aria-label="Nithinkrishna T D on GitHub">
                <Github size={14} aria-hidden="true" /> GitHub <ArrowUpRight size={12} aria-hidden="true" />
              </a>
              <a href={PORTFOLIO_URL} target="_blank" rel="noreferrer" aria-label="Nithinkrishna T D portfolio">
                <Globe size={14} aria-hidden="true" /> Portfolio <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
