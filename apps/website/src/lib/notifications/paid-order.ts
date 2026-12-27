import { after } from "next/server.js";
import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import type { PaymentDatabase } from "@/lib/payments/database";
import { orderItemName } from "@/lib/payments/order-view";
import type { PaymentSku } from "@/lib/payments/types";
import { formatBeijingTime } from "@/lib/time";
import { sendFeishuCard } from "./webhook";

type PaidOrder = {
  id: string;
  order_no: string;
  sku: PaymentSku;
  item_name: string;
  buyer_email: string;
  user_id: string | null;
  submission_id: string | null;
  charged_cents: number;
  currency: string;
  paid_at: string;
};

// Keep user-supplied text on one line and prevent Feishu mentions and links.
function cardText(value: string) {
  return value
    .replace(/\s+/g, " ")
    .replaceAll("<", "＜")
    .replaceAll(">", "＞")
    .replace(/[\\`*~[\]]/g, "\\$&");
}

function paidOrderCard(order: PaidOrder) {
  const plan = PAYMENT_CATALOG[order.sku];
  const product = plan.label.replace(/^VideoMotif /, "");
  const item = orderItemName(order.item_name);
  const amount = `$${(order.charged_cents / 100).toFixed(2)}`;
  const email = order.buyer_email?.match(/^(.).*(@[^@]+)$/u);
  const user = order.user_id;
  const time = formatBeijingTime(new Date(order.paid_at)).replaceAll("-", "/");
  const lines = [
    `**订单金额：** ${amount} ${order.currency}`,
    `**购买产品：** ${product}`,
    `**提交内容：** ${item ? cardText(item) : "—"}`,
    `**用户邮箱：** ${email ? cardText(email[1] + "•••" + email[2]) : "—"}`,
    `**用户 ID：** ${user ? user.slice(0, 4) + "…" + user.slice(-4) : "—"}`,
    `**Space：** ${plan.kind === "sponsor" ? "sponsor" : "tool"}`,
    `**订单号：** ${order.order_no}`,
    `**订单 ID：** ${order.id}`,
    `**内容 ID：** ${order.submission_id ?? "—"}`,
    `**时间：** ${time}`,
  ];
  return {
    msg_type: "interactive",
    card: {
      config: { wide_screen_mode: true },
      header: {
        template: "green",
        title: {
          tag: "plain_text",
          content: `【VideoMotif】 ${amount} · ${product} 付费成功`,
        },
      },
      elements: [{ tag: "markdown", content: lines.join("\n") }],
    },
  };
}

// Call only when this transaction won the transition to paid. Read the
// committed checkout snapshot, never buyer details from a callback or form.
export async function notifyPaidOrder(
  db: PaymentDatabase,
  orderId: string,
  mode: "prod" | "test" | undefined,
) {
  const url = process.env.FEISHU_PAYMENT_WEBHOOK_URL?.trim();
  if (!url || mode !== "prod" || process.env.VERCEL_ENV !== "production")
    return;

  const delivery = sendPaidOrder(db, orderId, url);
  try {
    after(delivery);
  } catch {
    // Outside a Next request there is no background task lifecycle.
    await delivery;
  }
}

async function sendPaidOrder(
  db: PaymentDatabase,
  orderId: string,
  url: string,
) {
  try {
    const { data, error } = await db
      .from("orders")
      .select(
        "id,order_no,sku,item_name,buyer_email,user_id,submission_id,charged_cents,currency,paid_at",
      )
      .eq("id", orderId)
      .eq("mode", "prod")
      .eq("status", "paid")
      .abortSignal(AbortSignal.timeout(3000))
      .maybeSingle<PaidOrder>();
    if (error) throw error;
    if (!data || !data.paid_at || !(data.charged_cents > 0)) return;
    const sent = await sendFeishuCard(
      url,
      paidOrderCard(data),
      process.env.FEISHU_PAYMENT_WEBHOOK_SECRET?.trim(),
      [1200, 3500],
    );
    if (!sent) console.warn("[notifications] Paid order delivery unconfirmed", orderId);
  } catch {
    // A notification failure cannot undo settlement. Do not log the bot URL.
    console.warn("[notifications] Paid order notification failed", orderId);
  }
}
