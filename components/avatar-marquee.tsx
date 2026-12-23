import Link from "next/link";
import { ListingIcon } from "@/components/listing-icon";
import type { Listing } from "@/lib/listing-types";

/** Top-starred listings scrolling by — real avatars, real names, links to detail pages. */
export function AvatarMarquee({ listings }: { listings: Listing[] }) {
  const row = (hidden: boolean) => (
    <div className="marquee-row" aria-hidden={hidden || undefined}>
      {listings.map((listing) => (
        <Link
          key={`${hidden ? "dup-" : ""}${listing.slug}`}
          className="marquee-item"
          href={`/listing/${listing.slug}`}
          tabIndex={hidden ? -1 : undefined}
        >
          <ListingIcon listing={listing} size={30} eager />
          <span>{listing.name}</span>
          <small>{listing.stars >= 1000 ? `${Math.round(listing.stars / 1000)}k★` : `${listing.stars}★`}</small>
        </Link>
      ))}
    </div>
  );
  return (
    <section className="marquee" aria-label="Most-starred tools in the index">
      <p className="eyebrow marquee-label">Most-starred in the index</p>
      <div className="marquee-viewport">
        <div className="marquee-mask">
          <div className="marquee-track">
            {row(false)}
            {row(true)}
          </div>
        </div>
      </div>
    </section>
  );
}
