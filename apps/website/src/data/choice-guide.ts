export interface ChoiceGuide {
  heading: string;
  options: { href: string; label: string; detail: string }[];
}

export const categoryChoices: ChoiceGuide = {
  heading: "Types of video editing software",
  options: [
    {
      href: "/categories/mobile-video-editors",
      label: "Phone editors",
      detail:
        "Trim a vertical clip, add captions and post directly from your phone.",
    },
    {
      href: "/categories/professional-video-editors",
      label: "Desktop timelines",
      detail:
        "Keep camera angles, dialogue and color adjustments in one project.",
    },
    {
      href: "/online-video-editors",
      label: "Browser editors",
      detail:
        "Make a quick edit on a shared computer without installing software.",
    },
    {
      href: "/ai-video-editors",
      label: "AI editing tools",
      detail:
        "Cut an existing recording by transcript or generate subtitles.",
    },
    {
      href: "/categories/screen-recorders",
      label: "Screen recorders",
      detail:
        "Capture a demonstration with voice commentary and share a recording.",
    },
    {
      href: "/categories/ai-video-generators",
      label: "Video generators",
      detail:
        "Start with a prompt when you have no footage yet.",
    },
  ],
};

export const categoryFaqs = [
  {
    question: "How do I narrow down the categories?",
    answer:
      "Start with the device you will export from. Then check whether you need offline editing, team access or a specific export resolution.",
  },
  {
    question: "Which type works for recording a tutorial?",
    answer:
      "Use a screen recorder for the demonstration. If you need to combine several takes, choose one with timeline editing or export the recording to a desktop editor.",
  },
];

export const directoryFaqs = [
  {
    question: "How do I narrow this video editing software list to free editors?",
    answer:
      "Choose your platform first, then filter for a free plan and check the watermark and resolution fields together. A free download alone tells you little about the file you can export.",
  },
  {
    question: "How do I choose between a browser editor and a desktop app?",
    answer:
      "Try a browser editor for short projects when installing software is inconvenient. For large local files or editing without internet access, start with a desktop editor and test playback on your device.",
  },
];

export const comparisonFaqs = [
  {
    question: "How should I compare video editing software for the same project?",
    answer:
      "Check operating system support, export resolution and watermark rules first. Then try the same short sequence in both editors and compare playback, caption corrections and export time.",
  },
  {
    question: "How can I compare a subscription with a one-time purchase?",
    answer:
      "Pick the same period for both options. For three years, add 36 monthly payments or three annual bills. Compare that total with the purchase price plus any upgrades, storage and credits you expect to use.",
  },
];
