"use server";

import { editorialWebsite } from "@/lib/submissions/editorial";
import { SOFTWARE_LIST } from "@/data/software";
import { toolWebsite } from "@/lib/submissions/presentation";
import { revalidatePath } from "next/cache";
import { requireAccount } from "@/lib/auth/server";
import {
  isSubmissionId,
  submissionDestination,
} from "@/lib/account/list-links";
import { paymentDatabase } from "@/lib/payments/database";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";
import { actOnCheckout } from "@/lib/payments/checkout-control";
import { pendingMessage } from "@/lib/payments/closure-request";
import { paymentStatus } from "@/lib/payments/status";
import {
  ownerOperations,
  ownerOptions,
  reviewerOperations,
  parseRevision,
} from "@/lib/submissions/review";
import { isReviewer } from "@/lib/submissions/review-access";

const errors: Record<string, string> = {
  invalid: "Choose a valid profile URL.",
  full: "No ad slot is available. The submission has not been approved.",
  shared: "Free listings can only be approved in production.",
  stale:
    "This submission has changed. Refresh the page and review the latest version.",
  locked: "This action is unavailable at the current review stage.",
  reason: "Enter a reason of up to 1,000 characters.",
  duplicate: "This website or profile address is already in use.",
  payment:
    "Payment could not be confirmed. Check My orders before resubmitting.",
  checkout:
    "An open checkout must close before you can withdraw. Refresh the order status.",
  identity:
    "You can’t change the website while there’s a payment or open checkout.",
  unchanged: "No changes to save.",
};
export async function updateReview(form: FormData): Promise<string | null> {
  const operation = String(form.get("operation"));
  const offline = operation === "unpublish";
  const staff = offline || reviewerOperations.includes(operation);
  const sid = String(form.get("sid"));
  const account = await requireAccount(
    staff
      ? submissionDestination(sid, {
          queue: offline ? "live" : "review",
          q: "",
        })
      : isSubmissionId(sid)
        ? "/submissions/" + sid
        : "/submissions",
  );
  const revision = Number(form.get("revision"));
  if (
    !isSubmissionId(sid) ||
    !form.has("revision") ||
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    (!staff && !ownerOperations.includes(operation))
  )
    return "Invalid request.";
  const mode = detectWaffoMode();
  const unavailable = "This submission is unavailable.";
  try {
    const db = paymentDatabase();
    let patch: Record<string, unknown> = {};
    if (staff) {
      if (!(await isReviewer(account.id))) return unavailable;
    } else {
      const { data: row, error } = await db
        .from("software_submissions")
        .select(
          "id,user_id,tier,official_url,description,status,revision,allow_resubmit,refund_review,orders(id,order_no,user_id,mode,status,confirming_at,expires_at,payment_cases,closeAction:checkout_close_action)",
        )
        .eq("id", sid)
        .eq("user_id", account.id)
        .single();
      if (error || !row) return unavailable;
      if (row.revision !== revision) return errors.stale;
      const options = ownerOptions(row);
      const orders = row.orders.filter(
        (o) => o.user_id === account.id && o.mode === mode,
      );
      if (row.tier !== "free" && !orders.length) return unavailable;
      const closing = orders.find((order) => order.closeAction)?.closeAction;
      if (closing && (closing === "withdraw" || operation === "withdraw")) {
        revalidatePath("/submissions", "layout");
        return pendingMessage({ action: closing });
      }
      if (operation === "withdraw") {
        if (!options.withdraw) return errors.locked;
        for (const order of orders) {
          if (order.status !== "pending") continue;
          if (paymentStatus(order) !== "pending") return errors.checkout;
          const pending = await actOnCheckout(
            db,
            account.id,
            order.id,
            order.order_no,
            "cancel",
            { action: "withdraw", revision },
          );
          if (pending && typeof pending !== "string") {
            revalidatePath("/submissions", "layout");
            revalidatePath("/payment", "layout");
            return pendingMessage(pending);
          }
          const check = await db
            .from("orders")
            .select("status")
            .eq("id", order.id)
            .eq("user_id", account.id)
            .eq("mode", mode)
            .single();
          if (!["canceled", "expired"].includes(check.data?.status))
            return errors.stale;
        }
      } else {
        if (!options.edit || (operation === "resubmit" && !options.resubmit))
          return errors.locked;
        const parsed = parseRevision(form, row);
        if ("error" in parsed)
          return parsed.error ?? "Check your submission details.";
        patch = parsed.patch;
      }
    }
    if (offline) {
      if (mode !== "prod") return unavailable;
      const { data, error } = await db.rpc("take_submission_offline", {
        sid,
        actor: account.id,
        expected_revision: revision,
      });
      if (error) throw error;
      if (data !== "ok") return errors[String(data)] ?? unavailable;
    } else {
      if (operation === "approve" && mode === "prod") {
        const { data: source, error } = await db
          .from("software_submissions")
          .select("official_url")
          .eq("id", sid)
          .eq("revision", revision)
          .single();
        if (error || !source) return errors.stale;
        const url = toolWebsite(source.official_url);
        if (!url) return "Invalid destination URL.";
        patch = {
          editorial: editorialWebsite(url.href),
          reserved: SOFTWARE_LIST.map((item) => item.slug),
        };
      }
      const { data, error } = await db.rpc("change_submission", {
        sid,
        actor: account.id,
        expected_revision: revision,
        environment: mode,
        operation,
        patch,
        note: staff ? String(form.get("note") ?? "").trim() : null,
        retry: staff && form.get("retry") === "on",
      });
      if (error) throw error;
      if (data !== "ok") return errors[String(data)] ?? unavailable;
    }
    if (offline || operation === "approve") {
      revalidatePath("/software", "layout");
      revalidatePath("/categories", "layout");
      revalidatePath("/sitemap.xml");
    }
  } catch (error) {
    if (error && typeof error === "object" && "code" in error) {
      if (error.code === "VM001" || error.code === "VM002") {
        revalidatePath("/submissions", "layout");
        return error.code === "VM001"
          ? pendingMessage({ action: "withdraw" })
          : errors.stale;
      }
    }
    return "Couldn’t confirm this change. Refresh the page before trying again.";
  }
  revalidatePath("/submissions", "layout");
  revalidatePath("/payment");
  revalidatePath("/payment/success");
  return null;
}
