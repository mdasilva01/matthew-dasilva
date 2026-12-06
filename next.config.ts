import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The cam generator is a standalone page in public/cam/; serve it at /cam.
  async rewrites() {
    return [{ source: "/cam", destination: "/cam/index.html" }];
  },
};

export default nextConfig;
