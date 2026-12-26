import { currentAccount } from "@/lib/auth/server";
import { NextResponse, after } from "next/server";
import crypto from "node:crypto";
import { notifySubmissionWebhook } from "@/lib/notifications/webhook";
import {
  cleanText,
  getClientIp,
  isSubmissionBody,
} from "@/lib/submissions/request";
import { SponsorFullError } from "@/lib/submissions/inventory";
import { AlreadyListedError, saveSubmission } from "@/lib/submissions/service";
import { parseSoftware } from "@/lib/submissions/software";
import { parseSponsor } from "@/lib/submissions/sponsor";

function failure(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (
    origin &&
    (!URL.canParse(origin) ||
      new URL(origin).host !== request.headers.get("host"))
  )
    return failure("Invalid origin.", 403);
  const account = await currentAccount().catch(() => undefined);
  if (account === undefined)
    return failure("Sign-in service unavailable.", 503);
  if (!account) return failure("Sign in to submit.", 401);
  const body: unknown = await request.json().catch(() => null);
  if (!isSubmissionBody(body)) return failure("Invalid JSON payload.", 400);

  // Silently acknowledge honeypot submissions without creating any records.
  if (cleanText(body.websiteHp, 100)) {
    return NextResponse.json({
      ok: true,
      id: `sub_${crypto.randomUUID().slice(0, 8)}`,
    });
  }

  const sponsor = cleanText(body.submissionType, 30) === "sponsor_slot";
  const input = sponsor ? parseSponsor(body) : parseSoftware(body);
  if (!("fields" in input)) return failure(input.error, 400);

  try {
    const { response, notification } = await saveSubmission(
      input,
      account,
      getClientIp(request),
      cleanText(body.paymentProvider, 20) || undefined,
    );
    if (notification) after(() => notifySubmissionWebhook(notification));
    return NextResponse.json(response, { status: notification ? 201 : 200 });
  } catch (err) {
    if (err instanceof AlreadyListedError || err instanceof SponsorFullError)
      return failure(err.message, 409);
    console.error("[submissions] Submission or checkout failed:", err);
    return failure(
      sponsor
        ? "Unable to initialize payment checkout right now. Please try again shortly."
        : "Unable to save your submission or start checkout right now. Please try again shortly.",
      502,
    );
  }
}
