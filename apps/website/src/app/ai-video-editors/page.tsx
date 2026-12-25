import { BEST_PICK_COLLECTIONS } from "@/data/collections";
import { pageMetadata } from "@/lib/metadata";
import { CollectionPage } from "@/components/directory/collection-page";

const collection = BEST_PICK_COLLECTIONS["ai-video-editors"];

export const metadata = pageMetadata(
  collection.path,
  collection.seoTitle,
  collection.seoDescription,
);

export default function AiVideoEditorsPage() {
  return <CollectionPage collection={collection} />;
}
