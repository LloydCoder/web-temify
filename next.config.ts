import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Playwright uses 127.0.0.1 while Next.js binds the dev server to localhost.
  // Explicitly trust this loopback origin so dev assets and HMR can load in CI.
  allowedDevOrigins: ["127.0.0.1"],
  typedRoutes: true,
};

export default nextConfig;
