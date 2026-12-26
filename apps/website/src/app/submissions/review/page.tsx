import { notFound } from "next/navigation";
import { AccountFrame } from "@/components/account/frame";
import { AccountHistory } from "@/components/account/history";
import {
  listUrl,
  pageNumber,
  reviewFilters,
  submissionDestination,
  type ListSearch,
} from "@/lib/account/list-links";
import { requireAccount } from "@/lib/auth/server";
import { pageMetadata } from "@/lib/metadata";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";
import { submissionRows } from "@/lib/submissions/list";
import { SubmissionListRow } from "../submission-row";
import { ReviewBadge } from "../review-badge";
import { queueHelp, TestNotice } from "./queue";

export const metadata = pageMetadata(
  "/submissions/review",
  "Review submissions | VideoMotif",
  "Editorial queue",
  { noIndex: true },
);

export default async function Review({
  searchParams,
}: {
  searchParams: Promise<ListSearch>;
}) {
  const params = await searchParams;
  const filters = reviewFilters(params);
  const { queue, q } = filters;
  const page = pageNumber(params.page);
  const account = await requireAccount(listUrl("review", filters, page));
  const result = await submissionRows(account.id, page, queue, q).catch(
    () => undefined,
  );
  if (result === null) notFound();
  return (
    <AccountFrame
      section="review"
      title="Review submissions"
      mobileTitle="Review queue"
    >
      <AccountHistory
        section="review"
        filters={filters}
        page={page}
        hasNext={result?.hasNext}
        failed={!result}
      >
        {result?.rows.length
          ? result.rows.map((row) => (
              <SubmissionListRow
                key={row.id}
                href={submissionDestination(row.id, filters, page)}
                row={row}
                badge={<ReviewBadge status={row.status} />}
                onHold={queue === "eligibility"}
              />
            ))
          : null}
      </AccountHistory>
      {queueHelp[queue] && (
        <p className="mt-4 leading-6 text-ink-2">{queueHelp[queue]}</p>
      )}
      {detectWaffoMode() === "test" && <TestNotice />}
    </AccountFrame>
  );
}
