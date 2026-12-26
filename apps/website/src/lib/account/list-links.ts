export const accountPaths = {
  orders: "/payment",
  submissions: "/submissions",
  review: "/submissions/review",
} as const;
export type AccountSection = keyof typeof accountPaths;
export const queues = ["review", "live", "refund", "eligibility"] as const;
export type ReviewQueue = (typeof queues)[number];
export type ReviewFilters = { queue: ReviewQueue; q: string };
export type ListFilters = { group: "all" | "listing" | "sponsor"; q: string };
export type ListSearch = {
  group?: unknown;
  queue?: unknown;
  q?: unknown;
  page?: unknown;
};

export function reviewFilters({ queue, q }: ListSearch): ReviewFilters {
  return {
    queue: queues.find((key) => key === queue) ?? "review",
    q: listFilters({ q }).q,
  };
}

export function listFilters({ group, q }: ListSearch): ListFilters {
  return {
    group: group === "listing" || group === "sponsor" ? group : "all",
    q: typeof q === "string" ? q.trim().slice(0, 80) : "",
  };
}

export function pageNumber(page: unknown) {
  return typeof page === "string" && /^[1-9]\d{0,5}$/.test(page)
    ? Number(page)
    : 1;
}

export function listParams(filters: ListFilters | ReviewFilters, page = 1) {
  const params = new URLSearchParams();
  if ("queue" in filters) {
    if (filters.queue !== "review") params.set("queue", filters.queue);
  } else if (filters.group !== "all") params.set("group", filters.group);
  if (filters.q) params.set("q", filters.q);
  if (page > 1) params.set("page", String(page));
  return params.toString();
}

export function listUrl(
  section: AccountSection,
  filters: ListFilters | ReviewFilters,
  page = 1,
) {
  const path = accountPaths[section];
  const query = listParams(filters, page);
  return query ? path + "?" + query : path;
}

export function isSubmissionId(id: unknown): id is string {
  return (
    typeof id === "string" &&
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)
  );
}

export function submissionDestination(
  id: string,
  filters: ListFilters | ReviewFilters,
  page = 1,
) {
  const path =
    "queue" in filters ? accountPaths.review : accountPaths.submissions;
  if (!isSubmissionId(id)) return path;
  const query = listParams(filters, page);
  return path + "/" + id + (query ? "?" + query : "");
}
