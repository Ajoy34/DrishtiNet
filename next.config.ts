import createMDX from "@next/mdx";
import type { NextConfig } from "next";

/**
 * The site is a static export hosted on GitHub Pages (https://ajoy34.github.io/DrishtiNet/).
 * No Next.js server runs in production, so: no proxy/middleware, route handlers, server
 * actions, cookies or ISR. Data that changes is read in the browser with the Firebase
 * client SDK; Firestore security rules are what protect it.
 *
 * NEXT_PUBLIC_BASE_PATH is "/DrishtiNet" on GitHub Pages (set by the deploy workflow)
 * and empty locally or on a custom domain.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // /bn/find-a-shop/ → bn/find-a-shop/index.html, which GitHub Pages serves directly.
  trailingSlash: true,
  // GitHub Pages has no image optimiser. Keep source images small instead.
  images: { unoptimized: true },
  // Unmatched URLs (e.g. a shop approved after the last build) get src/app/global-not-found.tsx,
  // which GitHub Pages serves as 404.html.
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Eye-health articles are MDX files in src/content/eye-health, imported by the article page.
const withMDX = createMDX({});

export default withMDX(nextConfig);
