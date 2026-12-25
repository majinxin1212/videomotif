// Editorial awards from independent review outlets, transcribed from public
// roundups on the dates below. Scores are the outlets' own lab/editor ratings
// and are distinct from app-store user ratings in market-ratings.json.

export interface EditorialPick {
  slug: string;
  outlet: "PCMag" | "TechRadar";
  award: string;
  score?: string;
  url: string;
  reviewedAt: string;
}

export const EDITORIAL_PICKS: EditorialPick[] = [
  // PCMag "The Best Video Editing Software for 2027" (updated 2026-12-11)
  {
    slug: "powerdirector",
    outlet: "PCMag",
    award: "Best Overall",
    score: "5.0 / 5 Exemplary",
    url: "https://www.pcmag.com/article2/0,2817,2397215,00.asp",
    reviewedAt: "2026-12-11",
  },
  {
    slug: "adobe-premiere",
    outlet: "PCMag",
    award: "Best for Professionals",
    score: "4.5 / 5 Outstanding",
    url: "https://www.pcmag.com/article2/0,2817,2397215,00.asp",
    reviewedAt: "2026-12-11",
  },
  {
    slug: "final-cut-pro",
    outlet: "PCMag",
    award: "Best for Professionals Using Macs",
    score: "4.0 / 5 Excellent",
    url: "https://www.pcmag.com/article2/0,2817,2397215,00.asp",
    reviewedAt: "2026-12-11",
  },
  {
    slug: "imovie",
    outlet: "PCMag",
    award: "Best for Easy Editing on Macs",
    score: "4.0 / 5 Excellent",
    url: "https://www.pcmag.com/article2/0,2817,2397215,00.asp",
    reviewedAt: "2026-12-11",
  },
  {
    slug: "davinci-resolve",
    outlet: "PCMag",
    award: "Best for Studio Work",
    score: "4.0 / 5 Excellent",
    url: "https://www.pcmag.com/article2/0,2817,2397215,00.asp",
    reviewedAt: "2026-12-11",
  },
  {
    slug: "filmora",
    outlet: "PCMag",
    award: "Best Value",
    url: "https://www.pcmag.com/article2/0,2817,2397215,00.asp",
    reviewedAt: "2026-12-11",
  },
  {
    slug: "clipchamp",
    outlet: "PCMag",
    award: "Best for Small Business Marketers & AI Voice-Overs",
    url: "https://www.pcmag.com/article2/0,2817,2397215,00.asp",
    reviewedAt: "2026-12-11",
  },
  // TechRadar "The best video editing software in 2026" (updated 2026-01-15)
  {
    slug: "adobe-premiere",
    outlet: "TechRadar",
    award: "Best video editing software overall",
    url: "https://www.techradar.com/best/best-video-editing-software",
    reviewedAt: "2026-01-15",
  },
  {
    slug: "davinci-resolve",
    outlet: "TechRadar",
    award: "Best video editing software for free",
    url: "https://www.techradar.com/best/best-video-editing-software",
    reviewedAt: "2026-01-15",
  },
  {
    slug: "powerdirector",
    outlet: "TechRadar",
    award: "Best beginner-friendly video editing software",
    url: "https://www.techradar.com/best/best-video-editing-software",
    reviewedAt: "2026-01-15",
  },
  {
    slug: "final-cut-pro",
    outlet: "TechRadar",
    award: "Best video editing software for Mac and iPad",
    url: "https://www.techradar.com/best/best-video-editing-software",
    reviewedAt: "2026-01-15",
  },
  {
    slug: "capcut",
    outlet: "TechRadar",
    award: "Best video editing software for social media",
    url: "https://www.techradar.com/best/best-video-editing-software",
    reviewedAt: "2026-01-15",
  },
];

export const EDITORIAL_PICKS_BY_SLUG: Record<string, EditorialPick[]> =
  EDITORIAL_PICKS.reduce<Record<string, EditorialPick[]>>((acc, pick) => {
    (acc[pick.slug] ??= []).push(pick);
    return acc;
  }, {});
