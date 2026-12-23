import type { NextConfig } from "next";
import { contentSecurityPolicy } from "./lib/csp";

const isProd = process.env.NODE_ENV === "production";

// The connector link is inlined into the page at build time and has no fallback in code
// (lib/config.ts), so a deployed build must not ship without it.
if (process.env.VERCEL && !process.env.NEXT_PUBLIC_MCP_URL?.trim())
  throw new Error("NEXT_PUBLIC_MCP_URL must be set for a Vercel build.");

// Demo mode (`pnpm demo`): fake sign-in and data from ./demo, so every screen opens without keys
// or a network. A deployed build never takes it.
const isDemo = process.env.WAREHOUSE_DEMO === "1" && !process.env.VERCEL;

const nextConfig: NextConfig = {
  ...(isDemo
    ? {
        turbopack: {
          resolveAlias: {
            "@clerk/nextjs": "./demo/clerk.tsx",
            "@clerk/nextjs/server": "./demo/clerk-server.ts",
          },
        },
      }
    : {}),
  // Portless serves the app on a real hostname that proxies to localhost; Next
  // 16 blocks its own dev chunks from any origin not listed here, and the page
  // then renders without client JS (Clerk never loads).
  allowedDevOrigins: [
    "memory.local.app.dev.sloosh.ai",
    "*.memory.local.app.dev.sloosh.ai",
    ...(process.env.NEXT_DEV_ORIGINS?.split(",")
      .map((s) => s.trim())
      .filter(Boolean) ?? []),
  ],
  compiler: {
    // As in sloosh and shopos-pro: error, warn and info stay in production.
    removeConsole: isProd ? { exclude: ["error", "warn", "info"] } : false,
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "img.clerk.com" }],
  },
  // The Brain page is gone; its links go home.
  async redirects() {
    return [{ source: "/now", destination: "/", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy(!isProd),
          },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
