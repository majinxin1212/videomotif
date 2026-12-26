import { PencilLine } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { control } from "@/components/account/frame";
import {
  FIELD_CLASS,
  LABEL_CLASS,
} from "@/components/directory/directory-form-controls";
import { ownerOptions } from "@/lib/submissions/review";
import type { CloseRequest } from "@/lib/payments/closure-request";
import type { SubmissionRow } from "@/lib/submissions/list";
import { ActionForm } from "./action-form";

const platforms = [
  "Windows",
  "macOS",
  "Web",
  "Linux",
  "iOS",
  "Android",
  "iPadOS",
];
const categories = [
  "Video Editing",
  "AI Video Editor",
  "Online / Browser Editor",
  "Screen Recording",
  "AI Video Generator",
  "Mobile Video App",
  "Open Source",
  "3D & VFX",
];

function Editor({ row, locked }: { row: SubmissionRow; locked: boolean }) {
  const sponsor = row.tier === "sponsored";
  const { resubmit } = ownerOptions(row);
  const title = resubmit ? "Edit and resubmit" : "Edit details";
  return (
    <Dialog>
      <DialogTrigger
        className={
          (resubmit
            ? "btn-brand inline-flex items-center justify-center gap-2 rounded-lg font-semibold"
            : control) + " min-h-11 w-full"
        }
      >
        <PencilLine size={16} aria-hidden />
        {title}
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 text-sm sm:max-w-2xl">
        <DialogHeader className="border-b p-5 pr-12 text-left sm:px-6 sm:pr-12">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="truncate">{row.name}</DialogDescription>
        </DialogHeader>
        <ActionForm
          id={row.id}
          revision={row.revision}
          footer={
            <div className="flex shrink-0 flex-col gap-2 border-t p-4 sm:flex-row sm:items-center sm:px-6">
              <button
                className="btn-brand min-h-11 rounded-lg px-4 font-semibold"
                name="operation"
                value={resubmit ? "resubmit" : "edit"}
              >
                {resubmit
                  ? row.status === "withdrawn" && row.tier !== "free"
                    ? "Restore draft"
                    : "Save and resubmit"
                  : "Save changes"}
              </button>
              {resubmit && (
                <button
                  className="min-h-11 rounded-lg border bg-elevated px-4 font-medium"
                  name="operation"
                  value="edit"
                >
                  Save without resubmitting
                </button>
              )}
              <DialogClose
                type="button"
                className="ml-auto hidden min-h-11 rounded-lg px-4 font-medium text-ink-2 hover:bg-subtle sm:inline-flex sm:items-center"
              >
                Cancel
              </DialogClose>
            </div>
          }
        >
          <div className="grid min-w-0 grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6 [&_input]:max-sm:text-base [&_select]:max-sm:text-base [&_textarea]:max-sm:text-base">
            {row.review_note && (
              <p className="whitespace-pre-wrap rounded-xl bg-subtle p-3 leading-5 text-ink-2 [overflow-wrap:anywhere] sm:col-span-2">
                {row.review_note}
              </p>
            )}
            <label className={LABEL_CLASS}>
              Product name
              <input
                className={FIELD_CLASS}
                name="name"
                required
                minLength={2}
                maxLength={sponsor ? 40 : 80}
                defaultValue={row.name}
              />
            </label>
            <label className={LABEL_CLASS}>
              Contact email
              <input
                className={FIELD_CLASS}
                name="contactEmail"
                type="email"
                required
                maxLength={120}
                defaultValue={row.contact_email}
              />
            </label>
            <label className={LABEL_CLASS + " sm:col-span-2"}>
              Website{" "}
              {locked && (
                <span className="font-normal text-ink-2">
                  · Linked to your order
                </span>
              )}
              <input
                className={
                  FIELD_CLASS + " read-only:bg-subtle read-only:text-ink-2"
                }
                type="url"
                name="officialUrl"
                required
                maxLength={300}
                readOnly={locked}
                defaultValue={row.official_url}
              />
            </label>
            <label className={LABEL_CLASS + " sm:col-span-2"}>
              Tagline
              <input
                className={FIELD_CLASS}
                name="tagline"
                required
                minLength={10}
                maxLength={180}
                defaultValue={row.tagline}
              />
            </label>
            {sponsor ? (
              <label className={LABEL_CLASS}>
                Brand color
                <input
                  className={FIELD_CLASS}
                  name="accent"
                  type="color"
                  defaultValue={
                    row.description?.match(
                      /Brand Accent: (#[a-f0-9]{6})/i,
                    )?.[1] ?? "#ff5a36"
                  }
                />
              </label>
            ) : (
              <>
                {[
                  [
                    "category",
                    "Category",
                    row.category,
                    [...new Set([...categories, row.category])],
                  ],
                  [
                    "pricingModel",
                    "Pricing model",
                    row.pricing_model,
                    ["Free", "Freemium", "One-time", "Paid"],
                  ],
                  [
                    "freeExportMax",
                    "Free export limit",
                    row.free_export_max,
                    ["", "4K", "1080p", "720p", "Trial only"],
                  ],
                  [
                    "watermark",
                    "Watermark",
                    row.watermark,
                    ["", "None", "Conditional", "Always on free", "Trial only"],
                  ],
                ].map(([name, label, value, items]) => (
                  <label key={name} className={LABEL_CLASS}>
                    {label}
                    <select
                      className={FIELD_CLASS}
                      name={name}
                      defaultValue={value ?? ""}
                    >
                      {items.map((item: string) => (
                        <option key={item} value={item}>
                          {item || "Unspecified"}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
                <fieldset className="sm:col-span-2">
                  <legend className={LABEL_CLASS}>Platforms</legend>
                  <div className="mt-2 flex flex-wrap gap-4">
                    {platforms.map((platform) => (
                      <label
                        key={platform}
                        className="inline-flex items-center gap-1.5"
                      >
                        <input
                          type="checkbox"
                          className="size-4 accent-primary"
                          name="platforms"
                          value={platform}
                          defaultChecked={row.platforms.includes(platform)}
                        />
                        {platform}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {[
                  ["pricingUrl", "Pricing URL", row.pricing_url],
                  ["logoUrl", "Logo URL", row.logo_url],
                  ["screenshotUrl", "Screenshot URL", row.screenshot_url],
                  ["demoVideoUrl", "Demo video URL", row.demo_video_url],
                  ["backlinkUrl", "Badge page URL", row.backlink_url],
                  ["promoCode", "Promo code", row.promo_code],
                ].map(([name, label, value]) => (
                  <label key={name} className={LABEL_CLASS}>
                    {label}
                    <input
                      className={FIELD_CLASS}
                      type={name === "promoCode" ? "text" : "url"}
                      maxLength={name === "promoCode" ? 80 : 300}
                      name={name}
                      defaultValue={value ?? ""}
                    />
                  </label>
                ))}
                <label className={LABEL_CLASS + " sm:col-span-2"}>
                  Description
                  <textarea
                    className={FIELD_CLASS + " min-h-28 py-2"}
                    name="description"
                    maxLength={1500}
                    defaultValue={row.description ?? ""}
                  />
                </label>
              </>
            )}
          </div>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}

export function EditControls({
  row,
  closeAction,
  children,
}: {
  row: SubmissionRow;
  closeAction: CloseRequest["action"] | null;
  children: React.ReactNode;
}) {
  if (closeAction === "withdraw") return children;
  const options = ownerOptions(row);
  const paid = row.orders.some((o) =>
    ["paid", "partially_refunded"].includes(o.status),
  );
  const pending = row.orders.some((o) => o.status === "pending");
  return (
    <>
      {options.edit && (
        <Editor row={row} locked={row.tier !== "free" || paid || pending} />
      )}
      {children}
      {options.withdraw && !closeAction && (
        <ActionForm
          id={row.id}
          revision={row.revision}
          confirm={`Withdraw ${row.name} from review?${pending ? " This will close the unpaid checkout." : ""}${paid ? " Your payment will be reviewed separately. This does not issue a refund." : ""}`}
        >
          <button
            className="min-h-10 w-full rounded-lg text-sm font-medium text-ink-2 hover:bg-danger-container hover:text-danger-text"
            name="operation"
            value="withdraw"
          >
            Withdraw submission
          </button>
        </ActionForm>
      )}
    </>
  );
}
