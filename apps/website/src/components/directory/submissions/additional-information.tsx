import { memo, type Ref } from "react";
import { ChevronDown } from "lucide-react";
import { FIELD_CLASS, LABEL_CLASS } from "../directory-form-controls";

export const AdditionalInformation = memo(function AdditionalInformation({
  details,
}: {
  details: Ref<HTMLDetailsElement>;
}) {
  return (
    <details
      ref={details}
      className="group rounded-xl border border-input bg-elevated"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        <span>
          Additional Information{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </span>
        <span className="ml-auto hidden text-xs font-normal text-muted-foreground sm:block">
          Export limits, store links &amp; promo
        </span>
        <ChevronDown
          size={16}
          aria-hidden
          className="shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180"
        />
      </summary>
      <div className="grid gap-4 px-4 pt-4 pb-5 sm:grid-cols-2">
        <label className={LABEL_CLASS}>
          Max Free Export
          <select name="freeExportMax" className={FIELD_CLASS}>
            <option value="">Select resolution</option>
            <option value="1080p">1080p Full HD</option>
            <option value="4K">4K UHD</option>
            <option value="720p">720p HD</option>
            <option value="Trial only">Trial only</option>
          </select>
        </label>
        <label className={LABEL_CLASS}>
          Watermark Policy
          <select name="watermark" className={FIELD_CLASS}>
            <option value="">Select policy</option>
            <option value="None">No watermark</option>
            <option>Conditional</option>
            <option value="Always on free">Watermark on free plan</option>
            <option value="Trial only">Trial watermark only</option>
          </select>
        </label>
        <label className={LABEL_CLASS}>
          Official Pricing Page URL
          <input
            type="url"
            maxLength={300}
            placeholder="https://example.com/pricing"
            name="pricingUrl"
            className={FIELD_CLASS}
          />
        </label>
        <label className={LABEL_CLASS}>
          Logo URL
          <input
            type="url"
            maxLength={300}
            placeholder="https://.../logo.svg"
            name="logoUrl"
            className={FIELD_CLASS}
          />
        </label>

        <label className={LABEL_CLASS}>
          Screenshot URL
          <input
            type="url"
            maxLength={300}
            placeholder="https://.../editor-ui.png"
            name="screenshotUrl"
            className={FIELD_CLASS}
          />
        </label>

        <label className={LABEL_CLASS}>
          Demo Video URL
          <input
            type="url"
            maxLength={300}
            placeholder="https://youtu.be/..."
            name="demoVideoUrl"
            className={FIELD_CLASS}
          />
        </label>
        <label className={LABEL_CLASS}>
          Promo Code
          <input
            type="text"
            maxLength={80}
            placeholder="e.g. VIDEOMOTIF20 (20% off)"
            name="promoCode"
            className={FIELD_CLASS}
          />
        </label>
        <label className={`${LABEL_CLASS} sm:col-span-2`}>
          Free Plan Limits &amp; Key Features
          <textarea
            rows={3}
            maxLength={1500}
            placeholder="Share exact free export caps, watermark triggers, or standout capabilities."
            name="description"
            className={`${FIELD_CLASS} h-auto py-2.5`}
          />
        </label>
      </div>
    </details>
  );
});
