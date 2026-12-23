import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allListings, getListing, typeLabels } from "@/data/listings";
import { ListingCard } from "@/components/listing-card";
import { ListingDetail } from "@/components/listing-detail";
import { SectionTitle } from "@/components/section-title";
import { isIndexableListing, listingMetaDescription, relatedListings, SITE_URL } from "@/lib/seo";

export const dynamicParams = true;

export function generateStaticParams() {
  // Pre-render the top listings; the rest render on demand (catalog is thousands).
  return [...allListings]
    .sort((a, b) => Number(b.verified) - Number(a.verified) || b.stars - a.stars)
    .slice(0, 200)
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const listing = getListing(slug);
  if (!listing) return {};
  const title = `${listing.name} ${typeLabels[listing.type]} — install, permissions & trust score`;
  const description = listingMetaDescription(listing);
  const path = `/listing/${listing.slug}`;
  const image = { url: `/listing/${listing.slug}/opengraph-image`, width: 1200, height: 630, alt: `${listing.name} on AgentStack` };
  return {
    title,
    description,
    alternates: { canonical: path },
    // Weakest tail stays reachable and linked, but out of the index (N7).
    ...(isIndexableListing(listing) ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: `${title} · AgentStack`,
      description,
      url: path,
      siteName: "AgentStack",
      type: "website",
      images: [image],
    },
    twitter: { card: "summary_large_image", title: `${title} · AgentStack`, description, images: [image.url] },
  };
}

export default async function ListingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = getListing(slug);
  if (!listing) notFound();

  const related = relatedListings(allListings, listing, 9);
  const canonical = `${SITE_URL}/listing/${listing.slug}`;
  const categoryUrl = `${SITE_URL}/browse?category=${encodeURIComponent(listing.category)}`;
  // GitHub account names are ambiguous; a bare lowercase handle reads as a
  // person, anything else (spaces, capitals) as an organisation/publisher.
  const authorType = /^[a-z0-9-]+$/.test(listing.author) ? "Person" : "Organization";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: listing.name,
        description: listingMetaDescription(listing),
        applicationCategory: listing.category,
        url: canonical,
        author: { "@type": authorType, name: listing.author },
        ...(listing.githubUrl.startsWith("http") ? { sameAs: [listing.githubUrl] } : {}),
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        ...(listing.pushedAt ? { dateModified: listing.pushedAt } : {}),
        // No aggregateRating: the trust score is our formula, not user reviews.
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Browse", item: `${SITE_URL}/browse` },
          { "@type": "ListItem", position: 3, name: listing.category, item: categoryUrl },
          { "@type": "ListItem", position: 4, name: listing.name, item: canonical },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ListingDetail listing={listing} />
      {related.length > 0 && (
        <div className="page-wrap">
          <section className="section">
            <SectionTitle
              eyebrow={`${listing.category} · ${typeLabels[listing.type]}`}
              title="Related listings"
              description="Same category and type first, ranked by verified status, trust score and GitHub stars."
              href={`/browse?category=${encodeURIComponent(listing.category)}`}
              linkLabel={`All ${listing.category}`}
            />
            <div className="listing-grid">
              {related.map((entry) => (
                <ListingCard key={entry.id} listing={entry} />
              ))}
            </div>
            <p className="rank-note">
              Looking for something else? <Link className="text-link" href="/browse">Browse the full directory</Link>
            </p>
          </section>
        </div>
      )}
    </>
  );
}
