import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Star } from "lucide-react";
import { typeLabels, type Listing } from "@/lib/listing-types";
import { ListingIcon } from "@/components/listing-icon";

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link href={`/listing/${listing.slug}`} className="listing-card">
      <div className="card-top">
        <span className="card-identity">
          <ListingIcon listing={listing} size={30} />
          <span className={`type-label ${listing.type}`}>{typeLabels[listing.type]}</span>
        </span>
        {listing.official
          ? <span className="verified"><BadgeCheck aria-hidden="true" /> Official</span>
          : listing.verified && <span className="verified"><BadgeCheck aria-hidden="true" /> Verified</span>}
      </div>
      <h3>{listing.name} <ArrowUpRight size={14} aria-hidden="true" /></h3>
      <p>{listing.description}</p>
      <div className="card-tags">{listing.tags.slice(0, 3).map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
      <div className="tool-line">by <strong>{listing.author}</strong></div>
      <div className="card-bottom">
        <div className="card-meta"><span><Star aria-hidden="true" />{listing.stars.toLocaleString()}</span><span>{listing.category}</span></div>
        <span className="trust-pill">{listing.trustScore}</span>
      </div>
    </Link>
  );
}
