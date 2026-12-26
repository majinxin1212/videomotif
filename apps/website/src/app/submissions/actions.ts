"use server";

import { editorialWebsite } from "@/lib/submissions/editorial";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAccount } from "@/lib/auth/server";
import { isSubmissionId } from "@/lib/account/list-links";

import { paymentDatabase } from "@/lib/payments/database";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";
import { actOnCheckout } from "@/lib/payments/checkout-control";
import { paymentStatus } from "@/lib/payments/status";
import { pendingMessage } from "@/lib/payments/closure-request";

import { submissionIntent } from "@/lib/submissions/intent";
export async function switchToFree(_: string, form: FormData) {
  const id = String(form.get("submission"));
  const details = isSubmissionId(id) ? "/submissions/" + id : "/submissions";
  const account = await requireAccount(details);
  const mode = detectWaffoMode();

  try {
    const db = paymentDatabase();
    const { data: row, error } = await db
      .from("software_submissions")
      .select(
        "id,user_id,official_url,tier,status,revision,orders(id,order_no,status,mode,user_id,sku,confirming_at,expires_at,payment_cases,closeAction:checkout_close_action)",
      )
      .eq("id", id)
      .eq("user_id", account.id)
      .single();
    if (error || !row) return "Submission unavailable. Refresh and try again.";
    // A stale tab must not cancel a checkout for a newer version of the draft.
    if (form.get("revision") !== String(row.revision))
      return "This submission has changed. Refresh and review the latest details before switching to free.";
    if (editorialWebsite(row.official_url))
      return "This website is already listed.";
    const orders = row.orders.filter(
      (o) => o.user_id === account.id && o.mode === mode,
    );

    const order = orders.find((o) => o.id === form.get("order"));
    if (
      !order ||
      row.status !== "draft" ||
      !["fastpass", "featured"].includes(row.tier) ||
      order.sku !== "submit:" + row.tier
    )
      return "This submission cannot be switched to free.";
    if (order.closeAction) {
      revalidatePath("/submissions", "layout");
      return pendingMessage({ action: order.closeAction });
    }
    const freeKey = submissionIntent(row.official_url, null);
    const duplicate = await db.rpc("listing_conflict", {
      buyer: account.id,
      address: row.official_url,
      environment: mode,
      exclude_id: id,
    });
    if (duplicate.error) throw duplicate.error;
    if (duplicate.data)
      return "This tool already has a listing or checkout. Your order was left unchanged.";
    const status = paymentStatus(order);
    if (status === "pending") {
      const pending = await actOnCheckout(
        db,
        account.id,
        order.id,
        order.order_no,
        "cancel",
        { action: "free", revision: row.revision },
      );
      if (pending && typeof pending !== "string") {
        revalidatePath("/submissions", "layout");
        revalidatePath("/payment", "layout");
        return pendingMessage(pending);
      }
    } else if (status !== "expired" && status !== "canceled") {
      return "Check the payment status before changing this plan.";
    }
    const result = await db.rpc("submit_closed_listing_free_checked", {
      oid: order.id,
      owner_id: account.id,
      environment: mode,
      free_key: freeKey,
      expected_revision: row.revision,
    });
    if (result.error) throw result.error;
    if (!result.data)
      return "The submission or order has changed. Refresh and review the latest details before switching to free.";
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "VM001"
    ) {
      revalidatePath("/submissions", "layout");
      return pendingMessage({ action: "withdraw" });
    }
    return "We couldn’t change the plan. Check My orders before trying again.";
  }
  revalidatePath("/submissions", "layout");
  revalidatePath("/payment");
  redirect(details);
}
