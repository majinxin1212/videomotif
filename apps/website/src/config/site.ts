export const site = {
  name: "VideoMotif",
  slogan: "Discover the Best Video Tools for Your Creative Workflow.",
  url: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://videomotif.com"),
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "support@videomotif.com",
  legalEntity: process.env.NEXT_PUBLIC_LEGAL_ENTITY || "VideoMotif",
  lastUpdated: "2026-12-25",
  // Set these to your real social profiles; blank profiles are hidden in the footer.
  social: {
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
  },
};
