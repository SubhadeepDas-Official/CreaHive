import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
