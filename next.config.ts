import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The local test database is only used in development.
  serverExternalPackages: ["@electric-sql/pglite"],

  experimental: {
    serverActions: {
      // Photos are shrunk on the phone first; Vercel refuses bodies over 4.5 MB.
      bodySizeLimit: "4mb",
    },
  },

  async headers() {
    return [
      {
        // Vercel's own *.vercel.app addresses are never indexed, so the site can
        // be fully built and tested there before the domain is bought.
        source: "/:path*",
        has: [{ type: "host" as const, value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/preview/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
