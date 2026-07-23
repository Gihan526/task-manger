import type { NextConfig } from "next";

/**
 * Proxy /api/* to the Express backend so the browser talks only to Next.js
 * (same-origin), keeping better-auth session cookies simple (no cross-origin
 * SameSite concerns). In development the backend runs on :4000.
 */
const backendUrl = process.env.BACKEND_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  rewrites: async () => [
    {
      source: "/api/:path*",
      destination: `${backendUrl}/api/:path*`,
    },
  ],
};

export default nextConfig;