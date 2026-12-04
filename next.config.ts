import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Image Docker légère : Next produit un dossier .next/standalone autonome.
  output: "standalone",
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
