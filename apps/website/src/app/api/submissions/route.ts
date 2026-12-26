import { cookies } from "next/headers";
import { addReference, historyCookie } from "@/lib/payments/history";
import { NextResponse, after } from "next/server";
import crypto from "node:crypto";
import { notifySubmissionWebhook } from "@/lib/notifications/webhook";
import {
  cleanText,
  getClientIp,
  isSubmissionBody,
} from "@/lib/submissions/request";
import { saveSubmission } from "@/lib/submissions/service";
import { parseSoftware } from "@/lib/submissions/software";
import { parseSponsor } from "@/lib/submissions/sponsor";

function failure(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: Request) {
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
      getClientIp(request),
      cleanText(body.paymentProvider, 20) || undefined,
    );
    after(() => notifySubmissionWebhook(notification));
    const result = NextResponse.json(response, { status: 201 });
    if (response.orderId && response.orderNo) {
      const previous = (await cookies()).get(historyCookie)?.value;
      result.cookies.set(historyCookie, addReference(previous, response.orderId, response.orderNo), {
        httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
        path: "/", maxAge: 90 * 86400,
      });
    }
    return result;
  } catch (err) {
    console.error("[submissions] Submission or checkout failed:", err);
    return failure(
      sponsor
        ? "Unable to initialize payment checkout right now. Please try again shortly."
        : "Unable to save your submission or start checkout right now. Please try again shortly.",
      502,
    );
  }
}
