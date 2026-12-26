import { paymentDatabase } from "@/lib/payments/database";

// Only the authenticated server route may insert. A local file fallback would
// acknowledge a submission that the owner could never see in My submissions.
export async function persistFreeSubmission(record: Record<string, unknown>) {
  const { error } = await paymentDatabase()
    .from("software_submissions")
    .insert(record);
  if (error) throw error;
  return "supabase" as const;
}
