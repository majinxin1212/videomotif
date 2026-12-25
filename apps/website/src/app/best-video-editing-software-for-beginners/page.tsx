import { BEST_PICK_COLLECTIONS } from "@/data/collections";
import { pageMetadata } from "@/lib/metadata";
import { CollectionPage } from "@/components/directory/collection-page";

const collection =
  BEST_PICK_COLLECTIONS["best-video-editing-software-for-beginners"];

export const metadata = pageMetadata(
  collection.path,
  collection.seoTitle,
  collection.seoDescription,
);

export default function BestBeginnersPage() {
  return <CollectionPage collection={collection} />;
}
