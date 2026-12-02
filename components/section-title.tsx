import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SectionTitle({ eyebrow, title, description, href, linkLabel }: { eyebrow: string; title: string; description?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && <Link className="text-link" href={href}>{linkLabel ?? "View all"} <ArrowUpRight aria-hidden="true" /></Link>}
    </div>
  );
}
