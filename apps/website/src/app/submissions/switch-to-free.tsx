"use client";
import { ChevronDown } from "lucide-react";
import { useActionState } from "react";
import { switchToFree } from "./actions";

export function SwitchToFree({
  id,
  orderId,
  revision,
}: {
  id: string;
  orderId: string;
  revision: number;
}) {
  const [error, action, busy] = useActionState(switchToFree, "");
  return (
    <details className="group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-lg border px-3 font-medium hover:bg-subtle [&::-webkit-details-marker]:hidden">
        Submit for free instead
        <ChevronDown
          size={16}
          className="transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <form
        action={action}
        className="mt-2 space-y-3 rounded-xl border bg-subtle p-4 leading-5"
      >
        <input type="hidden" name="submission" value={id} />
        <input type="hidden" name="order" value={orderId} />
        <input type="hidden" name="revision" value={revision} />
        <p className="text-ink-2">
          This closes any unpaid checkout and sends your saved details to the
          standard review queue. Add a VideoMotif badge to your site before
          publication.
        </p>
        <button
          disabled={busy}
          className="btn-brand min-h-11 rounded-lg px-4 font-semibold disabled:opacity-50"
        >
          Confirm free submission
        </button>
        {error && (
          <p role="alert" className="text-danger-text">
            {error}
          </p>
        )}
      </form>
    </details>
  );
}
