import type { LegalDocument } from "./types";
import { en } from "./en";

export type LegalSlug = LegalDocument["slug"];
export const legalSlugs: LegalSlug[] = ["privacy", "terms"];

export function getLegal() {
  return en;
}

export function getLegalDoc(slug: LegalSlug): LegalDocument {
  return en[slug];
}

/** Replace {{contactEmail}} / {{legalEntity}} placeholders with live site config. */
export function interpolateLegal(
  text: string,
  values: { contactEmail: string; legalEntity: string },
) {
  return text
    .replaceAll("{{contactEmail}}", values.contactEmail)
    .replaceAll("{{legalEntity}}", values.legalEntity);
}
