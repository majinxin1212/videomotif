import {
  accountPaths,
  isSubmissionId,
  listFilters,
  listUrl,
  pageNumber,
  reviewFilters,
  submissionDestination,
} from "@/lib/account/list-links";
import type { User } from "@supabase/supabase-js";
import { historyUrl, orderDestination } from "@/lib/payments/order-links";

export { orderDestination };

// Only accept a user returned by the Auth server. Profile metadata and the
// email supplied by a checkout form are not proof of mailbox ownership.
export function verifiedEmail(user: User | null) {
  if (!user?.email_confirmed_at || user.is_anonymous) return null;
  return user.email?.trim().toLowerCase() || null;
}

export const returnCookie = "vm-login-return";

export function loginDestination(value: unknown) {
  if (typeof value !== "string") return "/payment";
  if (
    [
      "/",
      "/submit",
      "/advertise",
      "/submissions",
      "/submissions/review",
      "/submissions/payments",
      "/payment",
    ].includes(value)
  )
    return value;
  if (/^\/(submit|advertise)\?draft=[0-9a-f-]{36}$/.test(value)) return value;
  const separator = value.indexOf("?");
  const path = separator < 0 ? value : value.slice(0, separator);
  const reviewId = path.startsWith(accountPaths.review + "/")
    ? path.slice(accountPaths.review.length + 1)
    : null;
  const submissionId = path.startsWith("/submissions/")
    ? path.slice("/submissions/".length)
    : null;
  if (
    path === "/payment" ||
    path === "/payment/success" ||
    path === "/submissions" ||
    path === accountPaths.review ||
    isSubmissionId(reviewId) ||
    isSubmissionId(submissionId)
  ) {
    const params = new URLSearchParams(
      separator < 0 ? "" : value.slice(separator + 1),
    );
    const page = pageNumber(params.get("page"));
    if (path === accountPaths.review || isSubmissionId(reviewId)) {
      const filters = reviewFilters({
        queue: params.get("queue"),
        q: params.get("q"),
      });
      return reviewId
        ? submissionDestination(reviewId, filters, page)
        : listUrl("review", filters, page);
    }
    const filters = listFilters({
      group: params.get("group"),
      q: params.get("q"),
    });
    if (path === "/submissions") return listUrl("submissions", filters, page);
    if (isSubmissionId(submissionId))
      return submissionDestination(submissionId, filters, page);
    if (path === "/payment") return historyUrl(filters, page);
    return orderDestination(params.get("id"), params.get("orderNo"), {
      filters,
      page,
      returned: params.get("returned") === "1",
    });
  }
  return "/payment";
}
