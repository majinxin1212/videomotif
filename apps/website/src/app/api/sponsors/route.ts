import { paymentDatabase } from "@/lib/payments/database";
import { publicSponsor } from "@/lib/submissions/publication";

export async function GET() {
  try {
    const { data, error } = await paymentDatabase()
      .from("active_sponsors")
      .select("ad_slot,ad_end,name,tagline,official_url,accent")
      .order("ad_slot")
      .limit(3)
      .abortSignal(AbortSignal.timeout(3500));
    if (error || !data) throw new Error("Cannot load placements");
    return Response.json(data.map(publicSponsor).filter(Boolean), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json([], {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
