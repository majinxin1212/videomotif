import { useRouter } from "next/navigation";
import { useAccountEmail } from "@/components/auth/account";
import { loginDestination } from "@/lib/auth/identity";
import { useEffectEvent, useEffect, useRef, useState } from "react";

type SubmissionResponse = {
  redirectTo?: string;
  ok?: boolean;
  id?: string;
  checkoutUrl?: string | null;
  error?: string;
};

type Draft = Record<string, string> & { platforms?: string[] };

export function useSubmission(restore: (draft: Draft) => void) {
  const router = useRouter();
  const email = useAccountEmail();
  const owner = useRef(email);
  useEffect(() => {
    if (email) owner.current = email;
  }, [email]);
  const restoreDraft = useEffectEvent(restore);
  useEffect(() => {
    if (!email) return;
    const nonce = new URLSearchParams(location.search).get("draft");
    if (!nonce) return;
    const key = "vm-draft:" + location.pathname;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (draft.nonce !== nonce) return;
      localStorage.removeItem(key);
      if (draft.until > Date.now() && (!draft.owner || draft.owner === email))
        restoreDraft(draft.payload);
    } catch {
      // Storage may be blocked by the browser.
    } finally {
      history.replaceState(history.state, "", location.pathname);
    }
  }, [email]);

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
      if (res.status === 401) {
        const nonce = crypto.randomUUID();
        const path =
          requiresCheckout && payload.submissionType === "sponsor_slot"
            ? "/advertise"
            : "/submit";
        try {
          // Email links can reopen the form in a different tab.
          localStorage.setItem(
            "vm-draft:" + path,
            JSON.stringify({
              nonce,
              owner: owner.current,
              payload,
              until: Date.now() + 3600000,
            }),
          );
        } catch {
          setErrorMsg(
            "Allow browser storage or sign in in another tab, then submit again.",
          );
          return null;
        }
        router.push(
          "/login?next=" + encodeURIComponent(path + "?draft=" + nonce),
        );
        redirecting = true;
        return null;
      }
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

      if (data.redirectTo) {
        router.push(loginDestination(data.redirectTo));
        redirecting = true;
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
