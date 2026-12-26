import { SOFTWARE_LIST } from "@/data/software";
import { toComparisonEditor } from "@/data/software-summary";

export const dynamic = "force-static";

// Avoid shipping editor details in the root layout on every page.
export function GET() {
  return Response.json(SOFTWARE_LIST.map(toComparisonEditor));
}
