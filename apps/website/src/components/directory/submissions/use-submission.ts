import { useEffect, useRef, useState } from "react";

type SubmissionResponse = {
  ok?: boolean;
  id?: string;
  checkoutUrl?: string | null;
  error?: string;
};

export function useSubmission() {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    // The back/forward cache restores the disabled form without remounting it.
    function onPageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      inFlight.current = false;
      setSubmitting(false);
    }

    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // The caller renders a receipt only when no checkout redirect is needed.
  async function submit(
    payload: Record<string, unknown>,
    requiresCheckout: boolean,
  ): Promise<string | null> {
    if (inFlight.current) return null;
    inFlight.current = true;
    setErrorMsg(null);
    setSubmitting(true);
    let redirecting = false;
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data: SubmissionResponse | null = await res.json();
      if (
        !res.ok ||
        data?.ok !== true ||
        typeof data.id !== "string" ||
        !data.id.trim()
      ) {
        setErrorMsg(
          typeof data?.error === "string" && data.error
            ? data.error
            : "Could not submit. Please check all fields and try again.",
        );
        return null;
      }

      if (data.checkoutUrl) {
        if (
          !requiresCheckout ||
          typeof data.checkoutUrl !== "string" ||
          !URL.canParse(data.checkoutUrl) ||
          new URL(data.checkoutUrl).protocol !== "https:"
        ) {
          setErrorMsg("Invalid checkout link. Please contact support.");
          return null;
        }
        window.location.assign(data.checkoutUrl);
        redirecting = true;
        return null;
      }
      if (requiresCheckout && !payload.websiteHp) {
        setErrorMsg("Checkout is unavailable. Please try again shortly.");
        return null;
      }
      return data.id;
    } catch {
      setErrorMsg("Network error while submitting. Please try again.");
      return null;
    } finally {
      // Keep the lock while the hosted checkout is loading.
      if (!redirecting) {
        setSubmitting(false);
        inFlight.current = false;
      }
    }
  }

  return { submit, submitting, errorMsg, setErrorMsg };
}
