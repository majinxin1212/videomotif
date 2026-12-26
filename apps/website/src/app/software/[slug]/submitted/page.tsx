import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import { requirePublishedListings } from "@/lib/submissions/published";
import { PublishedProfile } from "../published-profile";

type Props = { params: Promise<{ slug: string }> };

// A refund or withdrawal must take effect on the very next request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [row] = await requirePublishedListings(slug);
  return row
    ? pageMetadata(`/software/${slug}`, `${row.name} | VideoMotif`, row.tagline)
    : {};
}

export default async function SubmittedSoftwarePage({ params }: Props) {
  const { slug } = await params;
  const [row] = await requirePublishedListings(slug);
  if (!row) notFound();
  return <PublishedProfile row={row} />;
}
