import { sponsorInventory } from "@/lib/submissions/inventory";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    const { remaining, next_end } = await sponsorInventory();
    return Response.json({ remaining, nextEnd: next_end }, { headers });
  } catch {
    return Response.json({ remaining: null }, { status: 503, headers });
  }
}
