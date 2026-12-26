import { paymentDatabase } from "@/lib/payments/database";

export async function isReviewer(userId: string) {
  const { data, error } = await paymentDatabase()
    .from("submission_reviewers")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  return !error && data?.user_id === userId;
}
