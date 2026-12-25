import { DirectoryFormPage } from "@/components/directory/directory-form-page";
import { Zap } from "lucide-react";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { SubmitToolClient } from "@/components/directory/submit-tool-form";

// Kept indexable on purpose: tool founders search "submit ai video tool" /
// "submit video editor to directory" and this page is the paid-listing funnel.
export const metadata = pageMetadata(
  "/submit",
  "Submit an AI Video Tool or Editor | VideoMotif",
  "Submit your video editor, AI video generator, or screen recorder to VideoMotif. Choose Free Listing ($0), 48h Fastpass ($19), or 24h Featured ($49).",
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
            30+ Verified Tools
          </span>
          <span>
            <Zap size={12} className="text-brand-500" />
            24–48h Fastpass
          </span>
        </>
      }
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SubmitToolClient />
    </DirectoryFormPage>
  );
}
