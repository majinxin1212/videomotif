import {
  isSubmissionId,
  type ListFilters,
  type ReviewQueue,
} from "@/lib/account/list-links";
import { searchPattern } from "@/lib/account/search";
import { pageSize } from "@/lib/payments/history";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";
import { paymentDatabase, type PaymentDatabase } from "@/lib/payments/database";
import { isReviewer } from "./review-access";

const listFields =
  "id,user_id,name,official_url,tier,status,created_at,orders(id,sku,order_no,status,confirming_at,expires_at,payment_cases,created_at,paid_at,closeAction:checkout_close_action)";
const detailFields =
  `${listFields},published_at,first_published_at,ad_slot,ad_start,ad_end,listing_slug,tagline,category,revision,review_note,allow_resubmit,refund_review,modified_at,resubmitted_at,pricing_model,platforms,pricing_url,logo_url,screenshot_url,demo_video_url,backlink_url,promo_code,description,free_export_max,watermark,contact_email,submission_events(revision,action,feedback,changed_fields,created_at)` as const;

// Service-role queries must scope both the submission and its related orders.
function owned<Fields extends string>(
  db: PaymentDatabase,
  userId: string,
  fields: Fields,
) {
  if (!userId) throw new Error("An account is required.");
  return db
    .from("software_submissions")
    .select(fields)
    .eq("user_id", userId)
    .eq("orders.user_id", userId)
    .eq("orders.mode", detectWaffoMode())
    .or("tier.eq.free,orders.not.is.null")
    .order("created_at", { referencedTable: "orders", ascending: false });
}

export async function mySubmissions(
  userId: string,
  page: number,
  filters: ListFilters,
  db = paymentDatabase(),
) {
  const start = (page - 1) * pageSize;
  const query = owned(db, userId, listFields);
  if (filters.group === "listing") query.neq("tier", "sponsored");
  if (filters.group === "sponsor") query.eq("tier", "sponsored");
  if (filters.q) {
    const term = searchPattern(filters.q);
    query.or(`name.ilike.${term},official_url.ilike.${term}`);
  }
  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(start, start + pageSize);
  if (error || !data) throw new Error("Cannot load submissions");
  const rows = data.filter((row) => row.user_id === userId);
  return { rows: rows.slice(0, pageSize), hasNext: rows.length > pageSize };
}

export async function mySubmission(
  userId: string,
  id: string,
  db = paymentDatabase(),
) {
  if (!isSubmissionId(id)) return null;
  const { data, error } = await owned(db, userId, detailFields)
    .eq("id", id)
    .order("revision", {
      referencedTable: "submission_events",
      ascending: false,
    })
    .limit(10, { referencedTable: "submission_events" })
    .maybeSingle();
  if (error) throw error;
  return data?.user_id === userId && data.id === id ? data : null;
}

export type SubmissionRow = NonNullable<
  Awaited<ReturnType<typeof mySubmission>>
>;
export type SubmissionSummary = Awaited<
  ReturnType<typeof mySubmissions>
>["rows"][number];

export type { ReviewQueue } from "@/lib/account/list-links";

export function submissionRows(
  userId: string,
  page: number,
  queue: ReviewQueue,
  q = "",
) {
  return readQueue(userId, queue, { page, q });
}

// A direct detail link must still match this queue, even after a decision,
// a payment update or somebody else taking ownership of a submission.
export async function reviewSubmission(
  userId: string,
  id: string,
  queue: ReviewQueue,
) {
  if (!isSubmissionId(id)) return null;
  const result = await readQueue(userId, queue, { id });
  if (!result) return null;
  const row = result.rows[0];
  return {
    row:
      row &&
      row.id === id &&
      row.user_id !== userId &&
      "submission_events" in row
        ? row
        : null,
  };
}

async function readQueue(
  userId: string,
  queue: ReviewQueue,
  target: { page: number; q: string } | { id: string },
) {
  if (!(await isReviewer(userId))) return null;
  const db = paymentDatabase();
  const mode = detectWaffoMode();
  const detail = "id" in target;
  const start = detail ? 0 : (target.page - 1) * pageSize;
  const end = detail ? 0 : start + pageSize;
  const search = !detail && target.q ? searchPattern(target.q) : "";
  const match = `name.ilike.${search},official_url.ilike.${search}`;
  const others = "user_id.is.null,user_id.neq." + userId;
  const table = db.from("software_submissions");
  const query = (detail ? table.select(detailFields) : table.select(listFields))
    .eq("orders.mode", mode)
    .in("orders.status", ["paid", "partially_refunded"])
    .order("paid_at", { referencedTable: "orders", ascending: false })
    .order("id", { referencedTable: "orders", ascending: false })
    .or(others);

  if (detail) {
    query
      .eq("id", target.id)
      .order("revision", {
        referencedTable: "submission_events",
        ascending: false,
      })
      .limit(10, { referencedTable: "submission_events" });
  } else if (search && !(queue === "review" && mode === "prod")) {
    query.or(match);
  }

  if (queue === "review") {
    query
      .in("status", ["pending", "reviewing"])
      .or("tier.eq.free,orders.not.is.null");
    // The view resolves settled upgrades and excludes held receipts. Page
    // before fetching details so priority also applies across page boundaries.
    if (mode === "prod") {
      const priority = db
        .from("submission_review_queue")
        .select("id,order_id")
        .or(others);
      if (detail) priority.eq("id", target.id);
      else if (search) priority.or(match);
      const { data: entries, error } = await priority
        .order("paid_at", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: true })
        .order("id", { ascending: false })
        .range(start, end);
      if (error || !entries) throw new Error("Cannot load review queue");
      if (!entries.length) return { rows: [], hasNext: false };
      const current = entries.slice(0, pageSize);
      const { data, error: detailError } = await query.in(
        "id",
        current.map((e) => e.id),
      );
      if (detailError || !data) throw new Error("Cannot load review details");
      const byId = new Map(data.map((row) => [row.id, row]));
      const rows = current.flatMap((entry) => {
        const row = byId.get(entry.id);
        if (!row) return [];
        const orders = row.orders.filter(
          (o) => o.payment_cases?.listing_eligibility?.status !== "open",
        );
        // A receipt or refund may have landed between the two reads.
        if (entry.order_id !== (orders[0]?.id ?? null)) return [];
        if (!orders.length && row.tier !== "free") return [];
        return [{ ...row, orders }];
      });
      return { rows, hasNext: entries.length > pageSize };
    }
  } else if (queue === "live") {
    if (mode !== "prod") return { rows: [], hasNext: false };
    query
      .eq("status", "approved")
      .eq("refund_review", false)
      .not("user_id", "is", null)
      .or("published_at.not.is.null,ad_end.gt.now")
      .or("tier.eq.free,orders.not.is.null")
      .order("published_at", { ascending: false });
  } else {
    query.not("orders", "is", null);
    if (queue === "refund") query.eq("refund_review", true);
    else query.eq("orders.payment_cases->listing_eligibility->>status", "open");
  }
  const { data, error } = await query
    .order("created_at", { ascending: true })
    .order("id", { ascending: false })
    .range(start, end);
  if (error || !data) throw new Error("Cannot load submissions");
  return { rows: data.slice(0, pageSize), hasNext: data.length > pageSize };
}
