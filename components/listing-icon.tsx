"use client";

import { useState } from "react";
import { listingIconUrls, type Listing } from "@/lib/listing-types";

/** Correct listing icon (GitHub owner avatar) over a letter-tile fallback. */
export function ListingIcon({ listing, size = 34, className = "", eager = false }: { listing: Listing; size?: number; className?: string; eager?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const [srcIndex, setSrcIndex] = useState(0);
  const urls = listingIconUrls(listing);
  const failed = srcIndex >= urls.length;
  return (
    <span className={`listing-icon listing-icon-fallback ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      {listing.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 1).toUpperCase() || "?"}
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element -- remote owner avatars, thousands of listings
        <img
          className="listing-icon-img"
          src={urls[srcIndex]}
          alt=""
          width={size}
          height={size}
          loading={eager ? "eager" : "lazy"}
          style={{ opacity: loaded ? 1 : 0 }}
          onLoad={() => setLoaded(true)}
          onError={() => { setLoaded(false); setSrcIndex((i) => i + 1); }}
        />
      )}
    </span>
  );
}
