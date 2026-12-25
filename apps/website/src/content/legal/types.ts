/** A single info card (title + short description) rendered in a two-column grid. */
export type LegalCard = {
  title: string;
  description: string;
};

export type LegalSection = {
  /** Stable anchor id for the table of contents. */
  id: string;
  heading: string;
  /**
   * Each string is a paragraph. Inline tokens are rendered by the page:
   * `{{contactEmail}}` becomes a mailto link, `{{legalEntity}}` is replaced,
   * `**text**` is bold, and `[label](/path)` becomes an internal link.
   */
  paragraphs: string[];
  /** Optional bullet list rendered under the paragraphs. */
  bullets?: string[];
  /** Optional grid of title + description cards rendered under the paragraphs. */
  cards?: LegalCard[];
  /** Optional highlighted note rendered in a success callout box. */
  callout?: string;
  /** Optional paragraphs rendered after the bullet list. */
  paragraphsAfterBullets?: string[];
};

export type LegalDocument = {
  slug: "privacy" | "terms";
  title: string;
  /** Short label used in the legal document switcher. */
  shortTitle: string;
  updated: string;
  intro: string;
  /** Optional one-line summary shown in the "Related policies" strip. */
  relatedBody?: string;
  sections: LegalSection[];
};

export type LegalTranslations = {
  privacy: LegalDocument;
  terms: LegalDocument;
  /** UI strings around the legal pages and the consent banner. */
  ui: {
    toc: string;
    more: string;
    related: string;
    relatedBody: string;
    legalLabel: string;
    legalDocs: string;
    bannerTitle: string;
    bannerBody: string;
    bannerAccept: string;
    bannerManage: string;
    consentHeading: string;
    consentBody: string;
    consentPrivacy: string;
    consentTerms: string;
    effectiveNote: string;
  };
};
