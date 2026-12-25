import { LegalPage } from "@/components/legal/LegalPage";
import { getLegalDoc } from "@/content/legal";
import { pageMetadata } from "@/lib/metadata";

const doc = getLegalDoc("terms");

export const metadata = pageMetadata(
  "/terms",
  `${doc.title} | VideoMotif`,
  "VideoMotif Terms of Service — rules and disclosures for using our video software directory.",
  { noIndex: true },
);

export default function TermsPage() {
  return <LegalPage slug="terms" />;
}
