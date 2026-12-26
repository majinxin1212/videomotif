import { NextResponse, after } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { site } from "@/config/site";
import { SPONSOR_DURATION_MAP, SUBMIT_TIER_IDS } from "@/config/pricing";
import {
  PAYMENT_CATALOG,
  resolveSponsorSku,
  resolveSubmitSku,
} from "@/lib/payments/catalog";
import { paymentDatabase } from "@/lib/payments/database";
import { resolvePaymentAdapter } from "@/lib/payments/registry";
import type { PaymentSku } from "@/lib/payments/types";
import { notifySubmissionWebhook } from "@/lib/notifications/webhook";
import { formatBeijingTime } from "@/lib/time";

const VALID_PRICING = new Set(["Free", "Freemium", "One-time", "Paid"]);
const VALID_EXPORT_MAX = new Set(["4K", "1080p", "720p", "Trial only"]);
const VALID_WATERMARK = new Set([
  "None",
  "Conditional",
  "Always on free",
  "Trial only",
]);
const VALID_ACCOUNT = new Set(["No", "Optional", "Yes"]);
const VALID_PLATFORMS = new Set([
  "Windows",
  "macOS",
  "Linux",
  "Web",
  "iOS",
  "Android",
  "iPadOS",
]);

function isSafeHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

function cleanText(val: unknown, maxLen: number): string {
  return typeof val === "string" ? val.trim().slice(0, maxLen) : "";
}

function generateOrderNo(): string {
  const datePart = formatBeijingTime().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `VM-${datePart}-${randPart}`;
}

function getClientIp(request: Request): string | null {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp.slice(0, 64);

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  return null;
}

function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!supabaseUrl || !supabaseKey) return null;
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function persistFreeSubmission(
  record: Record<string, unknown>,
): Promise<"supabase" | "local"> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase
        .from("software_submissions")
        .insert(record);
      if (!error) return "supabase";
      console.warn(
        "[submissions] Supabase insert fallback triggered:",
        error.code,
        error.message,
      );
    } catch (err) {
      console.warn(
        "[submissions] Supabase request failed, using fallback:",
        err,
      );
    }
  }

  if (process.env.NODE_ENV === "production" || process.env.VERCEL)
    throw new Error("Submission storage unavailable");
  const dataDir = path.join(process.cwd(), ".data");
  await mkdir(dataDir, { recursive: true });
  await appendFile(
    path.join(dataDir, "submissions.jsonl"),
    `${JSON.stringify({ ...record, created_at: new Date().toISOString() })}\n`,
    "utf8",
  );
  return "local";
}

async function createOrderAndCheckout({
  submission,
  sku,
  buyerEmail,
  productName,
  preferredProvider,
  cancelPath,
}: {
  submission: { id: string };
  sku: PaymentSku;
  buyerEmail: string;
  productName: string;
  preferredProvider?: string;
  cancelPath: string;
}): Promise<{
  orderId: string;
  orderNo: string;
  provider: string;
  checkoutUrl: string;
}> {
  const spec = PAYMENT_CATALOG[sku];
  const orderId = crypto.randomUUID();
  const orderNo = generateOrderNo();
  const attemptId = crypto.randomUUID();
  const supabase = paymentDatabase();
  const adapter = resolvePaymentAdapter(preferredProvider);
  if (!adapter) throw new Error("Checkout unavailable.");

  const successParams = new URLSearchParams({ id: orderId, orderNo });
  const origin = site.url.origin;

  const checkout = await adapter.createCheckout({
    orderId,
    orderNo,
    submissionId: submission.id,
    metadata: { attemptId },
    sku,
    buyerEmail,
    productName,
    successUrl: `${origin}/payment/success?${successParams.toString()}`,
    cancelUrl: `${origin}${cancelPath}`,
  });

  try {
    if (
      !checkout.sessionId ||
      !checkout.checkoutUrl ||
      checkout.mode !== adapter.mode ||
      checkout.provider !== adapter.id ||
      new URL(checkout.checkoutUrl).protocol !== "https:"
    ) {
      throw new Error("Invalid checkout session.");
    }
    const { error } = await supabase.rpc("save_checkout", {
      submission,
      purchase: {
        id: orderId,
        order_no: orderNo,
        sku,
        mode: adapter.mode,
        item_name: `${spec.label} — ${productName}`,
        amount_cents: spec.amountCents,
        currency: spec.currency,
      },
      attempt: {
        id: attemptId,
        provider: adapter.id,
        sessionId: checkout.sessionId,
      },
    });
    if (error) throw new Error(`Checkout transaction failed: ${error.code}`);
  } catch (err) {
    if (checkout.sessionId) {
      await adapter
        .expireCheckout(checkout.sessionId)
        .catch(() =>
          console.error("[payments] Session cleanup failed", orderId),
        );
    }
    throw err;
  }

  return {
    orderId,
    orderNo,
    provider: checkout.provider,
    checkoutUrl: checkout.checkoutUrl,
  };
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  // Silent honeypot check for spam bots
  if (cleanText(body.websiteHp, 100)) {
    return NextResponse.json({
      ok: true,
      id: `sub_${crypto.randomUUID().slice(0, 8)}`,
    });
  }

  const clientIp = getClientIp(request);
  const createdAtBj = formatBeijingTime();
  const submissionType = cleanText(body.submissionType, 30);

  if (submissionType === "sponsor_slot") {
    const name = cleanText(body.name, 80);
    const officialUrl = cleanText(body.officialUrl, 300);
    const tagline = cleanText(body.tagline, 180);
    const durationKey = cleanText(body.duration, 10);
    const accent = cleanText(body.accent, 20) || "#ff5a36";
    const contactEmail = cleanText(body.contactEmail, 120);

    const selectedDuration = SPONSOR_DURATION_MAP[durationKey];
    if (!selectedDuration || !resolveSponsorSku(durationKey)) {
      return NextResponse.json(
        { ok: false, error: "Invalid sponsorship duration selected." },
        { status: 400 },
      );
    }
    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Product name must be at least 2 characters." },
        { status: 400 },
      );
    }
    if (!isSafeHttpUrl(officialUrl)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter a valid destination URL starting with https://.",
        },
        { status: 400 },
      );
    }
    if (tagline.length < 10) {
      return NextResponse.json(
        { ok: false, error: "Short tagline must be at least 10 characters." },
        { status: 400 },
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid work email address." },
        { status: 400 },
      );
    }

    const sponsorRecord = {
      id: crypto.randomUUID(),
      tier: "sponsored",
      name,
      official_url: officialUrl,
      pricing_url: null,
      download_url: null,
      app_store_url: null,
      google_play_url: null,
      web_app_url: null,
      logo_url: null,
      screenshot_url: null,
      demo_video_url: null,
      tagline,
      description: `Sponsor Slot reservation — ${selectedDuration.label} (${selectedDuration.price} · ${selectedDuration.monthlySub}), Brand Accent: ${accent}`,
      category: "Sponsor Slot",
      platforms: ["Web"],
      pricing_model: "Paid",
      starting_price: `${selectedDuration.label} (${selectedDuration.price})`,
      free_export_max: "1080p",
      watermark: "None",
      account_required: "Optional",
      ai_editing: false,
      auto_captions: false,
      beginner_friendly: false,
      browser_supported: true,
      free_limits_details: `Sponsor Slot booking: ${selectedDuration.label} (${selectedDuration.price} · ${selectedDuration.monthlySub}), Brand Accent: ${accent}.`,
      hardware_requirements: null,
      key_features: null,
      use_cases: null,
      best_for: null,
      not_for: null,
      alternatives_text: null,
      company_name: null,
      social_url: null,
      promo_code: null,
      contact_email: contactEmail,
      backlink_url: null,
      submitter_ip: clientIp,
      created_at_bj: createdAtBj,
      status: "pending",
    };

    const sponsorSku = resolveSponsorSku(durationKey)!;
    const preferredProvider = cleanText(body.paymentProvider, 20) || undefined;

    try {
      const storage = "supabase";
      const orderFlow = await createOrderAndCheckout({
        submission: sponsorRecord,
        sku: sponsorSku,
        buyerEmail: contactEmail,
        productName: name,
        preferredProvider,
        cancelPath: "/advertise",
      });

      after(() =>
        notifySubmissionWebhook({
          kind: "sponsor_slot",
          submissionId: sponsorRecord.id,
          name,
          officialUrl,
          tagline,
          contactEmail,
          tierOrPlan: `Sponsor Slot · ${selectedDuration.label}`,
          priceLabel: selectedDuration.price,
          category: "Sponsor Slot",
          paymentProvider: orderFlow.provider,
          paymentStatus: "pending",
          storage,
        }),
      );

      return NextResponse.json(
        {
          ok: true,
          id: sponsorRecord.id,
          orderId: orderFlow.orderId,
          orderNo: orderFlow.orderNo,
          storage,
          checkoutUrl: orderFlow.checkoutUrl,
          paymentProvider: orderFlow.provider,
          message: "Sponsor slot reservation received.",
        },
        { status: 201 },
      );
    } catch (err) {
      console.error("[submissions] Sponsor order/checkout failed:", err);
      return NextResponse.json(
        {
          ok: false,
          error:
            "Unable to initialize payment checkout right now. Please try again shortly.",
        },
        { status: 502 },
      );
    }
  }

  const tier = cleanText(body.tier, 20);
  const name = cleanText(body.name, 80);
  const officialUrl = cleanText(body.officialUrl, 300);
  const pricingUrl = cleanText(body.pricingUrl, 300) || null;
  const downloadUrl = cleanText(body.downloadUrl, 300) || null;
  const appStoreUrl = cleanText(body.appStoreUrl, 300) || null;
  const googlePlayUrl = cleanText(body.googlePlayUrl, 300) || null;
  const webAppUrl = cleanText(body.webAppUrl, 300) || null;
  const logoUrl = cleanText(body.logoUrl, 300) || null;
  const screenshotUrl = cleanText(body.screenshotUrl, 300) || null;
  const demoVideoUrl = cleanText(body.demoVideoUrl, 300) || null;
  const tagline = cleanText(body.tagline, 180);
  const description = cleanText(body.description, 1500) || null;
  const category = cleanText(body.category, 60);
  const pricingModel = cleanText(body.pricingModel, 20);
  const startingPrice = cleanText(body.startingPrice, 60) || null;
  const freeExportMax = cleanText(body.freeExportMax, 20) || null;
  const watermark = cleanText(body.watermark, 20) || null;
  const accountRequired = cleanText(body.accountRequired, 20) || null;
  const freeLimitsDetails = cleanText(body.freeLimitsDetails, 1000) || null;
  const hardwareRequirements =
    cleanText(body.hardwareRequirements, 200) || null;
  const useCases = cleanText(body.useCases, 400) || null;
  const bestFor = cleanText(body.bestFor, 240) || null;
  const notFor = cleanText(body.notFor, 240) || null;
  const alternativesText = cleanText(body.alternativesText, 240) || null;
  const companyName = cleanText(body.companyName, 100) || null;
  const socialUrl = cleanText(body.socialUrl, 300) || null;
  const promoCode = cleanText(body.promoCode, 80) || null;
  const contactEmail = cleanText(body.contactEmail, 120);
  const backlinkUrl = cleanText(body.backlinkUrl, 300) || null;

  const rawFeaturesText = cleanText(body.keyFeaturesText, 1000);
  const keyFeatures = rawFeaturesText
    ? rawFeaturesText
        .split(/\r?\n/)
        .map((line) => line.replace(/^[-•*]\s*/, "").trim())
        .filter(Boolean)
        .slice(0, 8)
    : null;

  const rawPlatforms = Array.isArray(body.platforms) ? body.platforms : [];
  const platforms = rawPlatforms
    .filter((p): p is string => typeof p === "string" && VALID_PLATFORMS.has(p))
    .slice(0, 7);

  // Validation
  if (!SUBMIT_TIER_IDS.has(tier)) {
    return NextResponse.json(
      { ok: false, error: "Invalid listing tier selected." },
      { status: 400 },
    );
  }
  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Software name must be at least 2 characters." },
      { status: 400 },
    );
  }
  if (!isSafeHttpUrl(officialUrl)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Please enter a valid Official Website URL starting with https://.",
      },
      { status: 400 },
    );
  }
  for (const [label, optUrl] of [
    ["Pricing URL", pricingUrl],
    ["Download Page URL", downloadUrl],
    ["Apple App Store URL", appStoreUrl],
    ["Google Play URL", googlePlayUrl],
    ["Web App URL", webAppUrl],
    ["Logo URL", logoUrl],
    ["Screenshot URL", screenshotUrl],
    ["Demo Video URL", demoVideoUrl],
    ["Social / GitHub URL", socialUrl],
    ["Backlink URL", backlinkUrl],
  ] as const) {
    if (optUrl && !isSafeHttpUrl(optUrl)) {
      return NextResponse.json(
        { ok: false, error: `${label} must be a valid http(s) URL.` },
        { status: 400 },
      );
    }
  }
  if (tagline.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Short tagline must be at least 10 characters." },
      { status: 400 },
    );
  }
  if (!category) {
    return NextResponse.json(
      { ok: false, error: "Please select a primary category." },
      { status: 400 },
    );
  }
  if (platforms.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Please select at least one supported platform." },
      { status: 400 },
    );
  }
  if (!VALID_PRICING.has(pricingModel)) {
    return NextResponse.json(
      { ok: false, error: "Invalid pricing model." },
      { status: 400 },
    );
  }
  if (freeExportMax && !VALID_EXPORT_MAX.has(freeExportMax)) {
    return NextResponse.json(
      { ok: false, error: "Invalid max free export resolution." },
      { status: 400 },
    );
  }
  if (watermark && !VALID_WATERMARK.has(watermark)) {
    return NextResponse.json(
      { ok: false, error: "Invalid watermark policy." },
      { status: 400 },
    );
  }
  if (accountRequired && !VALID_ACCOUNT.has(accountRequired)) {
    return NextResponse.json(
      { ok: false, error: "Invalid account requirement value." },
      { status: 400 },
    );
  }
  if (freeLimitsDetails && freeLimitsDetails.length < 10) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Please describe your free plan export limits and watermark rules (at least 10 characters).",
      },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid contact email address." },
      { status: 400 },
    );
  }

  const record = {
    id: crypto.randomUUID(),
    tier,
    name,
    official_url: officialUrl,
    pricing_url: pricingUrl,
    download_url: downloadUrl,
    app_store_url: appStoreUrl,
    google_play_url: googlePlayUrl,
    web_app_url: webAppUrl,
    logo_url: logoUrl,
    screenshot_url: screenshotUrl,
    demo_video_url: demoVideoUrl,
    tagline,
    description,
    category,
    platforms,
    pricing_model: pricingModel,
    starting_price: startingPrice,
    free_export_max: freeExportMax,
    watermark,
    account_required: accountRequired,
    ai_editing: typeof body.aiEditing === "boolean" ? body.aiEditing : null,
    auto_captions:
      typeof body.autoCaptions === "boolean" ? body.autoCaptions : null,
    beginner_friendly:
      typeof body.beginnerFriendly === "boolean" ? body.beginnerFriendly : null,
    browser_supported:
      Boolean(body.browserSupported) || platforms.includes("Web"),
    free_limits_details: freeLimitsDetails,
    hardware_requirements: hardwareRequirements,
    key_features: keyFeatures,
    use_cases: useCases,
    best_for: bestFor,
    not_for: notFor,
    alternatives_text: alternativesText,
    company_name: companyName,
    social_url: socialUrl,
    promo_code: promoCode,
    contact_email: contactEmail,
    backlink_url: backlinkUrl,
    submitter_ip: clientIp,
    created_at_bj: createdAtBj,
    status: "pending",
  };

  const submitSku = resolveSubmitSku(tier);
  const preferredProvider = cleanText(body.paymentProvider, 20) || undefined;

  try {
    const storage = submitSku
      ? "supabase"
      : await persistFreeSubmission(record);

    if (!submitSku) {
      after(() =>
        notifySubmissionWebhook({
          kind: "software_submission",
          submissionId: record.id,
          name,
          officialUrl,
          tagline,
          contactEmail,
          tierOrPlan: tier,
          priceLabel: "Free",
          category,
          platforms,
          pricingModel,
          backlinkUrl,
          promoCode,
          paymentProvider: null,
          paymentStatus: "unpaid",
          storage,
        }),
      );

      return NextResponse.json(
        {
          ok: true,
          id: record.id,
          storage,
          checkoutUrl: null,
          paymentProvider: null,
          message: "Submission received and queued for editorial review.",
        },
        { status: 201 },
      );
    }

    const orderFlow = await createOrderAndCheckout({
      submission: record,
      sku: submitSku,
      buyerEmail: contactEmail,
      productName: name,
      preferredProvider,
      cancelPath: "/submit",
    });

    const submitSpec = PAYMENT_CATALOG[submitSku];
    after(() =>
      notifySubmissionWebhook({
        kind: "software_submission",
        submissionId: record.id,
        name,
        officialUrl,
        tagline,
        contactEmail,
        tierOrPlan: submitSpec.label,
        priceLabel: `$${(submitSpec.amountCents / 100).toFixed(0)} ${submitSpec.currency}`,
        category,
        platforms,
        pricingModel,
        backlinkUrl,
        promoCode,
        paymentProvider: orderFlow.provider,
        paymentStatus: "pending",
        storage,
      }),
    );

    return NextResponse.json(
      {
        ok: true,
        id: record.id,
        orderId: orderFlow.orderId,
        orderNo: orderFlow.orderNo,
        storage,
        checkoutUrl: orderFlow.checkoutUrl,
        paymentProvider: orderFlow.provider,
        message: "Submission received and checkout initialized.",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[submissions] Submission or checkout failed:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Unable to save your submission or start checkout right now. Please try again shortly.",
      },
      { status: 502 },
    );
  }
}
