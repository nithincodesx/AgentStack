import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allListings, getListing } from "@/data/listings";
import { ListingDetail } from "@/components/listing-detail";

export function generateStaticParams() {
  return allListings.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const listing = getListing(slug);
  return listing ? {
    title: listing.name,
    description: listing.description,
    openGraph: {
      title: listing.name,
      description: listing.description,
      type: "website",
      images: [{ url: `/listing/${listing.slug}/opengraph-image`, width: 1200, height: 630, alt: `${listing.name} on AgentStack` }],
    },
  } : {};
}

export default async function ListingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = getListing(slug);
  if (!listing) notFound();
  return <ListingDetail listing={listing} />;
}
