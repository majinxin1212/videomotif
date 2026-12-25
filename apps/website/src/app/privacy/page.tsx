import { LegalPage } from "@/components/legal/LegalPage";
import { getLegalDoc } from "@/content/legal";
import { pageMetadata } from "@/lib/metadata";

const doc = getLegalDoc("privacy");

export const metadata = pageMetadata(
  "/privacy",
  `${doc.title} | VideoMotif`,
  "VideoMotif Privacy Policy — how we handle site data and your privacy rights.",
  { noIndex: true },
);

export default function PrivacyPage() {
  return <LegalPage slug="privacy" />;
}
