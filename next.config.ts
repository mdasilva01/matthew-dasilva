import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site's text is copy.html; this reads it into src/lib/content.ts.
  turbopack: {
    rules: { "copy.html": { loaders: ["./scripts/copy-loader.cjs"], as: "*.js" } },
  },
  // The cam generator is a standalone page in public/cam/; serve it at /cam.
  async rewrites() {
    return [{ source: "/cam", destination: "/cam/index.html" }];
  },
};

export default nextConfig;
