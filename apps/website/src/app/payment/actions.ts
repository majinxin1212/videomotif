"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { orderDestination } from "@/lib/auth/identity";
import { requireAccount } from "@/lib/auth/server";
import { paymentDatabase } from "@/lib/payments/database";
import { actOnCheckout } from "@/lib/payments/checkout-control";

export async function changeCheckout(_: string, form: FormData) {
  const id = String(form.get("id"));
  const orderNo = String(form.get("orderNo"));
  const target = orderDestination(id, orderNo);
  const action = form.get("action");
  if (target === "/payment" || (action !== "resume" && action !== "cancel"))
    return "Invalid order.";
  const account = await requireAccount(target);
  let url;
  try {
    url = await actOnCheckout(
      paymentDatabase(),
      account.id,
      id,
      orderNo,
      action,
    );
  } catch {
    return "We couldn’t confirm the checkout status. Refresh before trying again or contact support.";
  }
  if (action === "cancel") {
    revalidatePath("/payment", "layout");
    revalidatePath("/submissions", "layout");
  }
  redirect(typeof url === "string" ? url : target);
}
