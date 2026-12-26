import { requestTime } from "@/lib/request-time";
import Link from "next/link";
import { dateText } from "@/components/account/product";
import type { SubmissionRow } from "@/lib/submissions/list";
export function DeliveryStatus({ row }: { row: SubmissionRow }) {
  if (!row.first_published_at && row.tier !== "sponsored") return null;
  const now = requestTime();
  return (
    <div className="my-3 space-y-2 rounded-xl border bg-subtle p-4 text-sm">
      {row.published_at ? (
        <Link
          href={"/software/" + row.listing_slug}
          className="font-semibold text-link hover:underline"
        >
          View published profile ↗
        </Link>
      ) : row.first_published_at ? (
        <p>Profile offline</p>
      ) : null}
      {row.tier === "sponsored" &&
        (row.ad_slot ? (
          <p>
            Slot {row.ad_slot} ·{" "}
            {Date.parse(row.ad_end) <= now
              ? "Ended"
              : Date.parse(row.ad_start) > now
                ? "Not started"
                : "Live"}
            <br />
            {dateText(row.ad_start, true)} – {dateText(row.ad_end, true)}
          </p>
        ) : (
          <p>No active ad</p>
        ))}
    </div>
  );
}
