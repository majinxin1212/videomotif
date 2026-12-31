import type { SoftwareCardData } from "./software-summary";
import type { FreeExportMax, SoftwareEditor } from "./software";

export function verificationLabel({ testStatus: status, sampleExport }: Pick<SoftwareEditor, "testStatus" | "sampleExport">) {
  if (sampleExport) {
    return status === "mixed-sources"
      ? "Sample exported · Official and third-party sources"
      : "Sample exported · Sources checked";
  }
  if (status === "hands-on") return "Hands-on tested";
  return status === "mixed-sources" ? "Official and third-party sources" : "Sources checked";
}

export function platformLabel(platform: string, appleSiliconOnly?: boolean) {
  return platform === "macOS" && appleSiliconOnly ? "Mac (Apple silicon)" : platform;
}

export function supportLabel(value: boolean | null) {
  return value === null ? "Not verified" : value ? "Yes" : "No";
}

export function hasCleanExport(watermark: SoftwareEditor["watermark"], platform?: string) {
  return watermark === "None" || (platform === "Android" && watermark === "No watermark on Android");
}

export function freePlatformLabel(editor: Pick<SoftwareEditor, "freePlatforms">) {
  return editor.freePlatforms?.length ? `Free on ${editor.freePlatforms.join(" / ")}` : undefined;
}

export function freeAccessBadge(editor: Pick<SoftwareEditor, "freePlatforms" | "freeExportMax" | "limitedFreeAccess">) {
  if (editor.limitedFreeAccess) return freeExportBadge(editor.freeExportMax, true);
  return freePlatformLabel(editor) ?? freeExportBadge(editor.freeExportMax);
}

export function cardPriceLabel(editor: Pick<SoftwareCardData, "hasFreePlan" | "pricingModel" | "freePlatforms" | "freeExportMax" | "limitedFreeAccess">, compact: boolean) {
  if (!editor.hasFreePlan) return editor.pricingModel === "Not verified" ? "" : editor.pricingModel;
  if (!compact || editor.freeExportMax === "Credit packs") return freeAccessBadge(editor);
  return editor.limitedFreeAccess ? "Limited free" : freePlatformLabel(editor) ?? "Free";
}

export function resolutionSummary(editor: Pick<SoftwareEditor, "supports1080p" | "supports4k">) {
  return [
    editor.supports1080p !== null && `1080p: ${supportLabel(editor.supports1080p)}`,
    editor.supports4k !== null && `4K: ${supportLabel(editor.supports4k)}`,
  ].filter(Boolean).join(" · ");
}

export function exportSources(editor: Pick<SoftwareEditor, "watermarkSources" | "outputSources">) {
  const sources = [...(editor.outputSources ?? []), ...(editor.watermarkSources ?? [])];
  const labels = new Map<string, Set<string>>();
  for (const { href, label } of sources) {
    const names = labels.get(href) ?? new Set<string>();
    names.add(label);
    labels.set(href, names);
  }
  return Array.from(labels, ([href, names]) => ({ href, label: [...names].join(" · ") }));
}

// Stream copying preserves existing pixels, but cannot render a new 4K project.
export function canRenderFree4K(limit: FreeExportMax, supports4k: boolean | null) {
  return limit === "4K" || limit === "4K confirmed" || limit === "4K on compatible devices" || (limit === "No plan cap" && supports4k === true);
}

// A free upload, a generated clip and a downloadable render are distinct rights.
export function freeExportBadge(limit: FreeExportMax, limited = false): string {
  switch (limit) {
    case "1080p available": return "Free 1080p available";
    case "540p preview": return "Preview up to 540p";
    case "Reported 360p preview": return "360p preview reported";
    case "720p regional offer": return "720p in regional plan";
    case "1080p up to 10 min": return "1080p up to 10 min";
    case "Reported 4K": return "4K reported";
    case "Reported 4K excluded": return "4K reportedly paid";
    case "Reported 720p generation": return "720p generation reported";
    case "Reported 4K One-Tap": return "4K One-Tap (reported)";
    case "HD excluded": return "No free HD export";
    case "Encoder dependent": return "Depends on encoder";
    case "Reported 480p": return "480p reported";
    case "Reported 480p on Android": return "480p reported on Android";
    case "HD recording excluded": return "No free HD capture";
    case "HD (unspecified)": return "HD export (size unspecified)";
    case "Reported 720p": return "720p reported";
    case "Reported 1080p on Android": return "1080p reported on Android";
    case "Reported 720p for slideshows": return "720p reported for slideshows";
    case "Reported 720p in tutorial": return "720p in tutorial";
    case "Reported 1080p": return "1080p reported";
    case "Project dimensions": return "Project dimensions";
    case "4K excluded": return "No free 4K export";
    case "No Studio download": return "No free Studio download";
    case "No download": return "Paid downloads";
    case "720p (no download)": return "720p playback only";
    case "4K recording": return "Free 4K capture";
    case "2K recording": return "Free 2K capture";
    case "1080p recording": return "Free 1080p capture";
    case "Sync timeline": return "Sync timeline";
    case "Subtitle file": return "Subtitle file";
    case "720p recording": return "Free 720p capture";
    case "1080p upload": return "Free 1080p upload";
    case "540p generation": return "Free 540p generation";
    case "720p generation": return "Free 720p generation";
    case "No plan cap": return "No plan cap";
    case "Source resolution": return "Source resolution";
    case "4K on compatible devices": return "Free 4K on compatible devices";
    case "4K in sample": return "4K in one sample";
    case "4K confirmed":
    case "4K": return "Free 4K export";
    case "1080p":
    case "720p":
    case "576p":
    case "480p": return `Free ${limit} export`;
    case "Trial only": return "Trial only";
    case "No free plan": return "No free plan";
    case "Credit packs": return "Credit packs required";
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
  if (url.hostname === "apps.apple.com") label = url.pathname.startsWith("/us/") ? "US App Store" : "App Store";
  else if (url.hostname === "play.google.com") label = "Google Play";
  else if (url.pathname.includes("/download")) label = "Official download";
  else if (url.pathname.includes("/faq")) label = "Official FAQ";
  else if (/pricing|plans|membership|subscribe|purchase|buy|store|special-offers/i.test(url.pathname)) label = "View plan options";
  const links = [{ href, label: pricingLinkLabel ?? label }];
  if (androidUrl) links.push({ href: androidUrl, label: "Google Play" });
  return links;
}
