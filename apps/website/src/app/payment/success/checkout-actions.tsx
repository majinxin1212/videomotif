"use client";
import { useActionState } from "react";
import { changeCheckout } from "../actions";

export function CheckoutActions({
  id,
  orderNo,
  resumable,
}: {
  id: string;
  orderNo: string;
  resumable: boolean;
}) {
  const [message, action, busy] = useActionState(changeCheckout, "");
  return (
    <form action={action} className="mt-5 grid gap-2 print:hidden">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="orderNo" value={orderNo} />
      {resumable ? (
        <button
          name="action"
          value="resume"
          disabled={busy}
          className="btn-brand min-h-11 rounded-lg px-5 font-semibold disabled:opacity-50"
        >
          Continue payment
        </button>
      ) : (
        <p className="text-ink-2">
          Contact support to recover this checkout link.
        </p>
      )}
      <button
        name="action"
        value="cancel"
        disabled={busy}
        className="min-h-11 rounded-lg px-4 font-medium text-ink-2 hover:bg-subtle hover:text-danger-text disabled:opacity-50"
        onClick={(event) => {
          if (
            !window.confirm(
              "Cancel this order? Your submission details will be saved.",
            )
          )
            event.preventDefault();
        }}
      >
        Cancel order
      </button>
      {message && (
        <p role="alert" className="w-full text-danger-text">
          {message}
        </p>
      )}
    </form>
  );
}
