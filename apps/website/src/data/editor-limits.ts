import type { FreeExportMax, SoftwareEditor } from "./software";

export function verificationLabel(status: SoftwareEditor["testStatus"]) {
  if (status === "hands-on") return "Hands-on tested";
  return status === "mixed-sources" ? "Official and third-party sources" : "Sources checked";
}

export function platformLabel(platform: string, appleSiliconOnly?: boolean) {
  return platform === "macOS" && appleSiliconOnly ? "Mac (Apple silicon)" : platform;
}

export function supportLabel(value: boolean | null) {
  return value === null ? "Not verified" : value ? "Yes" : "No";
}

// Stream copying preserves existing pixels, but cannot render a new 4K project.
export function canRenderFree4K(limit: FreeExportMax, supports4k: boolean | null) {
  return limit === "4K" || limit === "4K confirmed" || (limit === "No plan cap" && supports4k === true);
}

// A free upload, a generated clip and a downloadable render are distinct rights.
export function freeExportBadge(limit: FreeExportMax, limited = false): string {
  switch (limit) {
    case "Project dimensions": return "Project dimensions";
    case "4K excluded": return "No free 4K export";
    case "No Studio download": return "No free Studio download";
    case "No download": return "Paid downloads";
    case "720p (no download)": return "720p playback only";
    case "4K recording": return "Free 4K capture";
    case "1080p recording": return "Free 1080p capture";
    case "1080p upload": return "Free 1080p upload";
    case "540p generation": return "Free 540p generation";
    case "720p generation": return "Free 720p generation";
    case "No plan cap": return "No plan cap";
    case "Source resolution": return "Source resolution";
    case "4K confirmed":
    case "4K": return "Free 4K export";
    case "1080p":
    case "720p":
    case "480p": return `Free ${limit} export`;
    case "Trial only": return "Trial only";
    case "No free plan": return "No free plan";
    case "Tool dependent": return limited ? "Limited free" : "Varies by tool";
    case "Not verified": return limited ? "Limited free" : "Free plan";
  }
}

export function outputSummary(limit: FreeExportMax) {
  if (limit === "Not verified") return "Free output unconfirmed";
  if (limit === "Tool dependent") return "Output varies by tool";
  return freeExportBadge(limit);
}

// Mobile availability alone can be limited to capture, generation or stabilization.
export function isMobileEditor(editor: Pick<SoftwareEditor, "categories">) {
  return editor.categories.includes("mobile");
}

// Keep plan evidence and store destinations independent of homepage affiliate links.
export function pricingLinksFor(editor: Pick<SoftwareEditor, "pricingUrl" | "androidUrl" | "pricingLinkLabel">) {
  const { pricingUrl: href, androidUrl, pricingLinkLabel } = editor;
  const url = new URL(href);
  let label = "Official product information";
  if (url.hostname === "apps.apple.com") label = "US App Store";
  else if (url.pathname.includes("/download")) label = "Official download";
  else if (url.pathname.includes("/faq")) label = "Official FAQ";
  else if (/pricing|plans|membership|subscribe|purchase|buy|store|special-offers/i.test(url.pathname)) label = "View plan options";
  const links = [{ href, label: pricingLinkLabel ?? label }];
  if (androidUrl) links.push({ href: androidUrl, label: "Google Play" });
  return links;
}
