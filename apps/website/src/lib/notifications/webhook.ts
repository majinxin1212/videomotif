import crypto from "node:crypto";

export interface SubmissionNotificationPayload {
  kind: "software_submission" | "sponsor_slot";
  submissionId: string;
  name: string;
  officialUrl: string;
  tagline: string;
  contactEmail: string;
  tierOrPlan: string;
  priceLabel?: string | null;
  category?: string | null;
  platforms?: string[];
  pricingModel?: string | null;
  backlinkUrl?: string | null;
  promoCode?: string | null;
  paymentProvider?: string | null;
  paymentStatus: string;
  storage: "supabase" | "local";
}

export interface PaymentNotificationPayload {
  kind: "payment.succeeded" | "payment.refunded" | "checkout.expired";
  provider: string;
  orderId: string;
  paymentId?: string;
  amountCents?: number;
  currency?: string;
  rawEventType: string;
}

function signFeishuWebhook(secret: string, timestamp: string): string {
  const stringToSign = `${timestamp}\n${secret}`;
  return crypto.createHmac("sha256", stringToSign).update("").digest("base64");
}

function escapeLarkMd(value: string): string {
  return value.replaceAll("\r\n", "\n").trim();
}

function formatMoney(amountCents?: number, currency = "USD"): string | null {
  if (typeof amountCents !== "number" || !Number.isFinite(amountCents)) {
    return null;
  }
  return `${currency.toUpperCase()} ${(amountCents / 100).toFixed(2)}`;
}

function buildFeishuSubmissionCard(payload: SubmissionNotificationPayload) {
  const isSponsor = payload.kind === "sponsor_slot";
  const title = isSponsor
    ? `New Sponsor Slot Inquiry · ${payload.name}`
    : `New Software Submission · ${payload.name}`;
  const template = isSponsor ? "orange" : "blue";

  const lines: string[] = [
    `**Product:** ${escapeLarkMd(payload.name)}`,
    `**Website:** ${escapeLarkMd(payload.officialUrl)}`,
    `**Plan:** ${escapeLarkMd(payload.tierOrPlan)}${payload.priceLabel ? ` (${escapeLarkMd(payload.priceLabel)})` : ""}`,
    `**Contact:** ${escapeLarkMd(payload.contactEmail)}`,
  ];

  if (payload.category) {
    lines.push(`**Category:** ${escapeLarkMd(payload.category)}`);
  }
  if (payload.pricingModel) {
    lines.push(`**Pricing Model:** ${escapeLarkMd(payload.pricingModel)}`);
  }
  if (payload.platforms && payload.platforms.length > 0) {
    lines.push(`**Platforms:** ${payload.platforms.join(", ")}`);
  }
  lines.push(`**Tagline:** ${escapeLarkMd(payload.tagline)}`);

  if (payload.backlinkUrl) {
    lines.push(`**Backlink URL:** ${escapeLarkMd(payload.backlinkUrl)}`);
  }
  if (payload.promoCode) {
    lines.push(`**Promo Code:** ${escapeLarkMd(payload.promoCode)}`);
  }

  const paymentSummary = payload.paymentProvider
    ? `${payload.paymentStatus} (${payload.paymentProvider})`
    : payload.paymentStatus;
  if (payload.paymentProvider) lines.push(`**Payment:** ${paymentSummary}`);
  lines.push(
    `**ID:** \`${payload.submissionId}\` · **Storage:** \`${payload.storage}\``,
  );

  return {
    msg_type: "interactive",
    card: {
      config: { wide_screen_mode: true },
      header: {
        title: { tag: "plain_text", content: title },
        template,
      },
      elements: [
        {
          tag: "markdown",
          content: lines.join("\n"),
        },
      ],
    },
  };
}

function buildFeishuPaymentCard(payload: PaymentNotificationPayload) {
  const isPaid = payload.kind === "payment.succeeded";
  const isRefund = payload.kind === "payment.refunded";
  const title = isPaid
    ? "Payment Succeeded · VideoMotif"
    : isRefund
      ? "Payment Refunded · VideoMotif"
      : "Checkout Expired · VideoMotif";
  const template = isPaid ? "green" : isRefund ? "red" : "grey";

  const amount = formatMoney(payload.amountCents, payload.currency);
  const lines = [
    `**Event:** \`${payload.kind}\` (${payload.rawEventType})`,
    `**Provider:** ${payload.provider}`,
    `**Order ID:** \`${payload.orderId}\``,
  ];
  if (payload.paymentId) {
    lines.push(`**Payment ID:** \`${payload.paymentId}\``);
  }
  if (amount) {
    lines.push(`**Amount:** ${amount}`);
  }

  return {
    msg_type: "interactive",
    card: {
      config: { wide_screen_mode: true },
      header: {
        title: { tag: "plain_text", content: title },
        template,
      },
      elements: [
        {
          tag: "markdown",
          content: lines.join("\n"),
        },
      ],
    },
  };
}

async function postFeishuWebhook(cardBody: Record<string, unknown>) {
  const url = process.env.FEISHU_WEBHOOK_URL?.trim();
  // A dedicated paid-order bot must not receive submissions or duplicate alerts.
  if (!url || url === process.env.FEISHU_PAYMENT_WEBHOOK_URL?.trim()) return;

  await sendFeishuCard(
    url,
    cardBody,
    process.env.FEISHU_WEBHOOK_SECRET?.trim(),
  );
}

// A lost response does not mean the card was lost. Only retry failures
// known to have happened before acceptance, never a generic timeout or 5xx.
type FeishuResult = "sent" | "rejected" | "unknown" | "retry";

async function postFeishuCardOnce(
  url: string,
  cardBody: Record<string, unknown>,
  secret?: string,
): Promise<FeishuResult> {
  const body: Record<string, unknown> = { ...cardBody };

  if (secret) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    body.timestamp = timestamp;
    body.sign = signFeishuWebhook(secret, timestamp);
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
  } catch (error) {
    const cause = error instanceof Error ? error.cause : null;
    const code =
      cause && typeof cause === "object" && "code" in cause ? cause.code : null;
    if (
      [
        "EAI_AGAIN",
        "ENOTFOUND",
        "ECONNREFUSED",
        "UND_ERR_CONNECT_TIMEOUT",
      ].includes(String(code))
    )
      return "retry";
    return "unknown";
  }

  const json = (await res.json().catch(() => null)) as {
    code?: number;
    StatusCode?: number;
  } | null;
  const code = json?.code ?? json?.StatusCode;
  if (code === 0) return res.ok ? "sent" : "unknown";
  if (res.status === 429 || code === 11232 || code === 99991400) return "retry";
  console.warn(
    "[notifications] Feishu response:",
    res.status,
    typeof code === "number" ? code : "invalid response",
  );
  if (typeof code === "number" || (res.status >= 400 && res.status < 500))
    return "rejected";
  return "unknown";
}

export async function sendFeishuCard(
  url: string,
  cardBody: Record<string, unknown>,
  secret?: string,
  retryDelays: readonly number[] = [],
) {
  let result = await postFeishuCardOnce(url, cardBody, secret);
  for (const delay of retryDelays) {
    if (result !== "retry") break;
    await new Promise((resolve) => setTimeout(resolve, delay));
    result = await postFeishuCardOnce(url, cardBody, secret);
  }
  if (result === "sent") return true;
  console.warn(
    "[notifications] Feishu delivery:",
    result === "retry" ? "retry limit reached" : result,
  );
  return false;
}

async function postGenericWebhook(
  event: string,
  data: Record<string, unknown>,
) {
  const url = process.env.SUBMISSION_WEBHOOK_URL?.trim();
  if (!url) return;

  const payload = JSON.stringify({
    event,
    timestamp: new Date().toISOString(),
    data,
  });

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": "VideoMotif-Webhook/1.0",
  };

  const secret = process.env.SUBMISSION_WEBHOOK_SECRET?.trim();
  if (secret) {
    headers["X-Webhook-Signature"] = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");
  }

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: payload,
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.warn(
      "[notifications] Generic webhook HTTP error:",
      res.status,
      text.slice(0, 300),
    );
  }
}

export async function notifySubmissionWebhook(
  payload: SubmissionNotificationPayload,
): Promise<void> {
  const tasks = [
    postFeishuWebhook(buildFeishuSubmissionCard(payload)),
    postGenericWebhook(`submission.${payload.kind}`, { ...payload }),
  ];

  const results = await Promise.allSettled(tasks);
  for (const r of results) {
    if (r.status === "rejected") {
      console.warn("[notifications] Submission webhook failed:", r.reason);
    }
  }
}

export async function notifyPaymentWebhook(
  payload: PaymentNotificationPayload,
): Promise<void> {
  const tasks = [
    postFeishuWebhook(buildFeishuPaymentCard(payload)),
    postGenericWebhook(payload.kind, { ...payload }),
  ];

  const results = await Promise.allSettled(tasks);
  for (const r of results) {
    if (r.status === "rejected") {
      console.warn("[notifications] Payment webhook failed:", r.reason);
    }
  }
}
