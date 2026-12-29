import { SOFTWARE_LIST } from "@/data/software";
import { serializeJsonLd } from "@/lib/json-ld";
import { DirectoryFormPage } from "@/components/directory/directory-form-page";
import { Zap } from "lucide-react";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { SubmitToolClient } from "@/components/directory/submit-tool-form";
import { SUBMIT_TIERS } from "@/config/pricing";

const [free, fastpass, featured] = SUBMIT_TIERS;

// Kept indexable on purpose: tool founders search "submit ai video tool" /
// "submit video editor to directory" and this page is the paid-listing funnel.
export const metadata = pageMetadata(
  "/submit",
  "Submit an AI Video Tool or Editor | VideoMotif",
  `Submit your video editor, AI video generator, or screen recorder to VideoMotif. Choose ${free.name} (${free.price}), ${fastpass.reviewHours}h ${fastpass.name} (${fastpass.price}), or ${featured.reviewHours}h ${featured.name} (${featured.price}).`,
);

export default function SubmitPage() {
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
        name: "Submit Tool",
        item: canonicalUrl("/submit"),
      },
    ],
  };

  return (
    <DirectoryFormPage
      breadcrumb="Submit Tool"
      title="Submit Your Software"
      description="Share the basics. Our editors will verify pricing, export limits and watermark rules before publishing."
      badges={
        <>
          <span>
            <i className="size-1.5 rounded-full bg-success" />
            {SOFTWARE_LIST.length} Software Profiles
          </span>
          <span>
            <Zap size={12} className="text-brand-500" />
            {fastpass.reviewHours}h {fastpass.name}
          </span>
        </>
      }
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <SubmitToolClient />
    </DirectoryFormPage>
  );
}
