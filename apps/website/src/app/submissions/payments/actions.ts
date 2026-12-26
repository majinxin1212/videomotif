"use server";
import { requireAccount } from "@/lib/auth/server";
import { operationsPath, operate } from "@/lib/payments/operations";
import { revalidatePath } from "next/cache";
export async function handlePayment(form: FormData) {
  const account = await requireAccount(operationsPath);
  const outcome = await operate(account.id, form);
  revalidatePath(operationsPath);
  return outcome;
}
