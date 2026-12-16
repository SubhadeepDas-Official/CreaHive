import type { NextConfig } from "next";

const watchSlot = process.env.CREAHIVE_WATCH_SLOT;
const watchingProduction = watchSlot === "a" || watchSlot === "b";

const nextConfig: NextConfig = {
  // Local production watch builds into an inactive slot without overwriting the live app.
  ...(watchingProduction ? {
    distDir: `.next-watch/${watchSlot}`,
    typescript: { tsconfigPath: ".tsconfig.production-watch.json" },
  } : {}),
  // The development badge overlaps the rightmost mobile dashboard tab.
  devIndicators: false,
  // Playwright and local tools open the dev server as 127.0.0.1. Next blocks that host unless it is listed.
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    // A replaced file in public/ keeps the same address. The image optimizer
    // stores the old picture under that address for hours, so a refresh still
    // shows it. In dev, send the file itself so a normal reload is the new one.
    unoptimized: process.env.NODE_ENV === "development",
  },
  experimental: {
    agentFeedback: true,
    // Profile photos are up to 2 MB. The default action and proxy limits are 1 MB.
    serverActions: { bodySizeLimit: "3mb" },
    proxyClientMaxBodySize: "3mb",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
