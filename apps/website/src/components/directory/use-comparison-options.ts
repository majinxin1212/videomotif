import { useEffect, useState } from "react";
import type { ComparisonEditor } from "@/data/software-summary";

// This hook only mounts when the user opens the lazy comparison dialog.
export function useComparisonOptions() {
  const [options, setOptions] = useState<ComparisonEditor[]>([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const response = await fetch("/compare/editors.json", {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Comparison data unavailable");
      const data: ComparisonEditor[] = await response.json();
      if (!Array.isArray(data) || !data.length)
        throw new Error("Invalid comparison data");
      if (!controller.signal.aborted) setOptions(data);
    }
    load().catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setFailed(false);
    setAttempt((previous) => previous + 1);
  }

  return { options, failed, retry };
}
