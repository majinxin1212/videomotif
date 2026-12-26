import { createClient } from "@supabase/supabase-js";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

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

export async function persistFreeSubmission(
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
