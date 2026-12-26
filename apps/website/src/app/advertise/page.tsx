import { serializeJsonLd } from "@/lib/json-ld";
import { SPONSOR_FROM_MONTHLY } from "@/config/pricing";
import { DirectoryFormPage } from "@/components/directory/directory-form-page";
import { Sparkles } from "lucide-react";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { AdvertiseFormClient } from "@/components/directory/advertise-form";

// Sponsor sales page: kept out of the index so crawl & ranking focus stays on
// the editor reviews and shortlists. /submit stays indexable on purpose — it is
// the entry point tool founders search for.
export const metadata = pageMetadata(
  "/advertise",
  "Advertise Your Video Software — Sponsor Slots | VideoMotif",
  `Promote your video editor, AI video generator, or screen recorder across VideoMotif's homepage, directory, and alternatives pages. Plans from ${SPONSOR_FROM_MONTHLY}.`,
  { noIndex: true },
);

export default function AdvertisePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: canonicalUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Advertise",
        item: canonicalUrl("/advertise"),
      },
    ],
  };

  return (
    <DirectoryFormPage
      breadcrumb="Advertise"
      title="Advertise Your Video Software"
      description="Reach high-intent creators comparing video tools across our homepage, directory, and alternatives pages."
      badges={
        <>
          <span>
            <i className="size-1.5 rounded-full bg-success" />3 Sponsor Slots
          </span>
          <span>
            <Sparkles size={12} className="text-brand-500" />
            Live Preview
          </span>
        </>
      }
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <AdvertiseFormClient />
    </DirectoryFormPage>
  );
}
