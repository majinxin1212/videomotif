import type { ReactNode } from "react";
import { AccountRow } from "@/components/account/history";
import { PlanProduct } from "@/components/account/product";
import type { SubmissionSummary } from "@/lib/submissions/list";
import {
  submissionPresentation,
  toolWebsite,
} from "@/lib/submissions/presentation";
import { ReviewBadge } from "./review-badge";

export function SubmissionListRow({
  row,
  href,
  badge,
  onHold,
}: {
  row: SubmissionSummary;
  href: string;
  badge?: ReactNode;
  onHold?: boolean;
}) {
  const { sku, label, order, paymentLabel } = submissionPresentation(row);
  const host = toolWebsite(row.official_url)?.host ?? "—";
  return (
    <AccountRow
      href={href}
      product={<PlanProduct title={row.name} subtitle={label} sku={sku} />}
      reference={
        <span
          title={host}
          className="truncate text-xs max-md:max-w-[40vw] lg:text-sm"
        >
          {host}
        </span>
      }
      createdAt={row.created_at}
      badge={badge ?? <ReviewBadge status={row.status} />}
      trailing={
        order || onHold ? (
          <span className="text-right text-[13px] font-medium leading-5 max-[375px]:text-xs md:max-lg:max-w-20 lg:text-sm">
            <span className="sr-only">Payment </span>
            {onHold ? "On hold" : paymentLabel}
          </span>
        ) : (
          <span aria-hidden className="hidden text-right text-ink-2 md:block">
            —
          </span>
        )
      }
    />
  );
}
