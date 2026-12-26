import type { NextConfig } from "next";

// Cache Components (Next.js 16's new default) requires every session/cookie read
// to sit behind a Suspense boundary with "use cache: private" directives. This app
// is an internal, fully-authenticated portal — almost nothing is public/static —
// so we use the traditional dynamic-rendering model instead: simpler, and far
// better documented for whoever maintains this after us.
const nextConfig: NextConfig = {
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
