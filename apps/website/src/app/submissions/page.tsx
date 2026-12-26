import Link from "next/link";
import { isOperator, operationsPath } from "@/lib/payments/operations";
import { ClipboardCheck, ReceiptText } from "lucide-react";
import { AccountFrame } from "@/components/account/frame";
import { AccountHistory } from "@/components/account/history";
import { SubmissionListRow } from "./submission-row";
import {
  listFilters,
  listUrl,
  pageNumber,
  submissionDestination,
  type ListSearch,
} from "@/lib/account/list-links";
import { requireAccount } from "@/lib/auth/server";
import { pageMetadata } from "@/lib/metadata";
import { mySubmissions } from "@/lib/submissions/list";
import { isReviewer } from "@/lib/submissions/review-access";

export const metadata = pageMetadata(
  "/submissions",
  "My submissions | VideoMotif",
  "Track your listings and sponsorships.",
  { noIndex: true },
);

export default async function Submissions({
  searchParams,
}: {
  searchParams: Promise<ListSearch>;
}) {
  const params = await searchParams;
  const filters = listFilters(params);
  const page = pageNumber(params.page);
  const account = await requireAccount(listUrl("submissions", filters, page));
  const [result, reviewer, operator] = await Promise.all([
    mySubmissions(account.id, page, filters).catch(() => null),
    isReviewer(account.id).catch(() => false),
    isOperator(account.id).catch(() => false),
  ]);
  return (
    <AccountFrame section="submissions" title="My submissions">
      <AccountHistory
        section="submissions"
        filters={filters}
        page={page}
        hasNext={result?.hasNext}
        failed={!result}
      >
        {result?.rows.length
          ? result.rows.map((row) => (
              <SubmissionListRow
                key={row.id}
                row={row}
                href={submissionDestination(row.id, filters, page)}
              />
            ))
          : null}
      </AccountHistory>
      {operator && (
        <Link
          href={operationsPath}
          prefetch={false}
          className="mr-5 mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-link hover:underline"
        >
          <ReceiptText size={16} /> Payment operations
        </Link>
      )}
      {reviewer && (
        <Link
          href="/submissions/review"
          prefetch={false}
          className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-link hover:underline max-sm:float-right"
        >
          <ClipboardCheck size={16} />
          Review submissions
        </Link>
      )}
    </AccountFrame>
  );
}
