import { createRequire } from "node:module";
import type { NextConfig } from "next";

// Next's config loader resolves relative imports from the launcher directory.
const { SOFTWARE_LIST }: typeof import("./src/data/software") =
  createRequire(__filename)("./src/data/software");

const nextConfig: NextConfig = {
  devIndicators: false,
  headers() {
    // Only document loads need the form's LCP image. React preload hints also
    // run when Next prefetches these routes from unrelated pages.
    return ["/submit", "/advertise"].map((source) => ({
      source,
      missing: [{ type: "header" as const, key: "rsc" }],
      headers: [
        {
          key: "Link",
          value:
            "</submit-background.webp>; rel=preload; as=image; fetchpriority=high",
        },
      ],
    }));
  },
  redirects() {
    return [
      {
        source: "/software/:slug/submitted",
        destination: "/software/:slug",
        permanent: true,
      },
    ];
  },
  rewrites() {
    // Resolve live profiles before Next picks the static route, including RSC navigation.
    const builtIn = SOFTWARE_LIST.map(({ slug }) => slug).join("|");
    return {
      beforeFiles: [
        {
          source: `/software/:slug((?!(?:${builtIn})$)[a-z0-9-]+)`,
          destination: "/software/:slug/submitted",
        },
      ],
    };
  },
  env: {
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
  },
};

export default nextConfig;
