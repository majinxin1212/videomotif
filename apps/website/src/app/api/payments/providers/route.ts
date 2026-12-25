import { NextResponse } from "next/server";
import { getEnabledPaymentProviders } from "@/lib/payments/registry";

export async function GET() {
  return NextResponse.json({
    providers: getEnabledPaymentProviders(),
  });
}
