import type { FreeExportMax } from "./software";

export function supportLabel(value: boolean | null) {
  return value === null ? "Not verified" : value ? "Yes" : "No";
}

// Stream copying preserves existing pixels, but cannot render a new 4K project.
export function canRenderFree4K(limit: FreeExportMax) {
  return limit === "4K" || limit === "4K confirmed" || limit === "No plan cap";
}
