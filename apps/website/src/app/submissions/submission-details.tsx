import type { ReactNode } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import {
  AccountDetails,
  detailLink,
  infoGrid,
} from "@/components/account/details";
import { PlanProduct } from "@/components/account/product";
import { CopyReference } from "@/components/account/copy-reference";
import type { SubmissionRow } from "@/lib/submissions/list";
import type { PaymentSku } from "@/lib/payments/types";
import {
  sponsorBookingPrice,
  submissionLinks,
  type submissionPresentation,
} from "@/lib/submissions/presentation";
import { ReviewHistory } from "./review-history";

export function SubmissionDetailsLayout({
  row,
  state,
  summary,
  reviewer = false,
}: {
  row: SubmissionRow;
  state: ReturnType<typeof submissionPresentation>;
  summary: ReactNode;
  reviewer?: boolean;
}) {
  const { website, websiteRoles, links } = submissionLinks(row, reviewer);
  return (
    <AccountDetails
      product={
        <PlanProduct
          title={row.name}
          subtitle={state.label}
          sku={state.sku}
          large
        />
      }
      description={row.tagline}
      link={
        website ? (
          <a
            className={detailLink + " max-w-full"}
            href={website.href}
            title={website.href}
            target="_blank"
            rel="noreferrer"
          >
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {website.href === `https://${website.host}/`
                ? website.host
                : website.href}
              {websiteRoles.length > 0 && " · " + websiteRoles.join(", ")}
            </span>
            <ArrowUpRight size={16} className="shrink-0" />
          </a>
        ) : reviewer ? (
          <span className="text-ink-2 [overflow-wrap:anywhere]">
            {row.official_url}
          </span>
        ) : null
      }
      summary={summary}
    >
      <SubmissionInformation
        row={row}
        sku={state.sku}
        reviewer={reviewer}
        links={links}
      />
    </AccountDetails>
  );
}

function SubmissionInformation({
  row,
  sku,
  reviewer,
  links,
}: {
  row: SubmissionRow;
  sku?: PaymentSku;
  reviewer: boolean;
  links: ReturnType<typeof submissionLinks>["links"];
}) {
  const sponsor = row.tier === "sponsored";
  const accent =
    sponsor && row.description?.match(/Brand Accent: (#[a-f0-9]{6})/i)?.[1];
  const price =
    reviewer && sponsor && sponsorBookingPrice(row.description, sku);
  const description =
    price || row.description?.trim() === row.tagline?.trim()
      ? null
      : row.description;
  const hasExtra = (reviewer || !sponsor) && (links.size > 0 || description);
  const resourceTitle = !description
    ? "Links"
    : links.size
      ? "Description and links"
      : "Description";
  return (
    <>
      <h2 className="text-lg font-semibold">Submission information</h2>
      <dl className={infoGrid + " [overflow-wrap:anywhere]"}>
        {row.category && (!sponsor || row.category !== "Sponsor Slot") && (
          <div>
            <dt>Category</dt>
            <dd>{row.category}</dd>
          </div>
        )}
        <div>
          <dt>Contact email</dt>
          <dd>{row.contact_email}</dd>
        </div>
        {price && (
          <div>
            <dt>Booking price</dt>
            <dd>{price}</dd>
          </div>
        )}
        {sponsor ? (
          accent && (
            <div>
              <dt>Brand color</dt>
              <dd className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-4 rounded border"
                  style={{ backgroundColor: accent }}
                />
                {accent}
              </dd>
            </div>
          )
        ) : (
          <>
            {row.platforms.length > 0 && (
              <div>
                <dt>Platforms</dt>
                <dd>{row.platforms.join(", ")}</dd>
              </div>
            )}
            {row.pricing_model && (
              <div>
                <dt>Pricing model</dt>
                <dd>{row.pricing_model}</dd>
              </div>
            )}
            {row.free_export_max && (
              <div>
                <dt>Free export limit</dt>
                <dd>{row.free_export_max}</dd>
              </div>
            )}
            {row.watermark && (
              <div>
                <dt>Watermark</dt>
                <dd>{row.watermark}</dd>
              </div>
            )}
          </>
        )}
        {row.promo_code && (reviewer || !sponsor) && (
          <div>
            <dt>Promo code</dt>
            <dd>{row.promo_code}</dd>
          </div>
        )}
        <div className="sm:col-span-2">
          <dt>Submission ID</dt>
          <dd>
            <CopyReference label="Copy submission ID" value={row.id} />
          </dd>
        </div>
      </dl>
      {(hasExtra || row.submission_events.length > 0) && (
        <div className="mt-5 space-y-1 border-t pt-3">
          {!!hasExtra && (
            <details open={reviewer} className="group">
              <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between font-medium hover:text-link [&::-webkit-details-marker]:hidden">
                {resourceTitle}
                <ChevronDown
                  size={16}
                  className="transition-transform group-open:rotate-180"
                />
              </summary>
              <div className="space-y-3 pb-3 leading-6 text-ink-2 [overflow-wrap:anywhere]">
                {description && (
                  <p className="whitespace-pre-wrap">{description}</p>
                )}
                {Array.from(links, ([url, { labels, href }]) => {
                  const name = labels.join(", ");
                  return href ? (
                    <a
                      key={url}
                      href={href}
                      rel="noreferrer"
                      target="_blank"
                      className="flex items-center gap-1.5 text-link hover:underline"
                    >
                      <span>
                        {name} · {url}
                      </span>
                      <ArrowUpRight className="shrink-0" size={14} />
                    </a>
                  ) : (
                    <p key={url}>
                      {name} · {url}
                    </p>
                  );
                })}
              </div>
            </details>
          )}
          <ReviewHistory row={row} />
        </div>
      )}
    </>
  );
}
