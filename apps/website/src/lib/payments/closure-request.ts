import { editorialWebsite } from "@/lib/submissions/editorial";
import { submissionIntent } from "@/lib/submissions/intent";
import type { PaymentDatabase } from "./database";
import type { OrderSnapshot } from "./reconcile";

export type CloseRequest = {
  action: "cancel" | "free" | "withdraw";
  revision?: number;
};

// Buyer instructions live in the existing append-only payment action log.
// Keep their namespace separate from operator decisions on orders and hooks.
// The first instruction for this exact attempt wins, including across tabs.
export async function closeRequest(
  db: PaymentDatabase,
  order: OrderSnapshot,
  attemptId: string,
): Promise<CloseRequest | null> {
  if (!order.user_id) return null;
  const { data, error } = await db
    .from("payment_actions")
    .select("outcome,attempt")
    .eq("mode", order.mode)
    .eq("actor", order.user_id)
    .eq("target", "checkout:" + attemptId)
    .eq("reference", order.id)
    .eq("operation", "note")
    .order("id", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  if (!["cancel", "withdraw", "free"].includes(data.outcome))
    throw new Error("Invalid checkout instruction");
  return { action: data.outcome, revision: data.attempt ?? undefined };
}

export async function requestClosure(
  db: PaymentDatabase,
  order: OrderSnapshot,
  attemptId: string,
  request: CloseRequest,
) {
  if (!order.user_id) throw new Error("Missing checkout owner");
  const existing = await closeRequest(db, order, attemptId);
  if (existing) return existing;
  const { error } = await db.from("payment_actions").insert({
    mode: order.mode,
    actor: order.user_id,
    target: "checkout:" + attemptId,
    reference: order.id,
    operation: "note",
    reason: "Buyer requested closure of an unpaid checkout",
    outcome: request.action,
    attempt: request.revision ?? null,
  });
  if (error) throw error;
  const saved = await closeRequest(db, order, attemptId);
  if (!saved) throw new Error("Unable to confirm checkout instruction");
  return saved;
}

export function pendingMessage({ action }: CloseRequest) {
  const next =
    action === "free"
      ? "switch to Free Listing"
      : action === "withdraw"
        ? "withdraw your submission"
        : "cancel your order";
  return `Request received. We’ll ${next} once the checkout expires and we confirm there was no payment. Please don’t pay using the old link.`;
}

// These RPCs lock and recheck the closed order, eligibility and revision.
// A transient failure leaves the order expired so reconciliation can retry.
export async function finishRequest(
  db: PaymentDatabase,
  order: OrderSnapshot,
  request: CloseRequest,
) {
  if (request.action === "cancel") return;
  const { data: row, error } = await db
    .from("software_submissions")
    .select("id,official_url,status,tier,revision")
    .eq("id", order.submission_id)
    .eq("user_id", order.user_id)
    .single();
  if (error || !row) throw new Error("Missing checkout submission");
  // A changed draft or eligibility invalidates this instruction permanently.
  if (row.revision !== request.revision) return;
  if (request.action === "withdraw") {
    if (row.status === "withdrawn") return;
    const result = await db.rpc("change_submission", {
      sid: row.id,
      actor: order.user_id,
      environment: order.mode,
      expected_revision: request.revision,
      operation: "withdraw",
      patch: {},
    });
    if (result.error) throw result.error;
    return;
  }
  if (row.tier === "free") return;
  if (
    row.status !== "draft" ||
    order.sku !== "submit:" + row.tier ||
    editorialWebsite(row.official_url)
  )
    return;
  const match = await db.rpc("listing_conflict", {
    buyer: order.user_id,
    address: row.official_url,
    environment: order.mode,
    exclude_id: row.id,
  });
  if (match.error) throw match.error;
  if (match.data) return;
  const result = await db.rpc("submit_closed_listing_free_checked", {
    oid: order.id,
    owner_id: order.user_id,
    environment: order.mode,
    free_key: submissionIntent(row.official_url, null),
    expected_revision: request.revision,
  });
  // A false result expires the instruction. Only RPC failures need a retry.
  if (result.error) throw result.error;
}
