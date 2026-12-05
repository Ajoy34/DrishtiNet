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
