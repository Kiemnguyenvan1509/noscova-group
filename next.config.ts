import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { withPayload } from "@payloadcms/next/withPayload";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  poweredByHeader: false,
  headers: async () => [{
    source: "/:path*",
    headers: [
      { key: "X-Frame-Options", value: "SAMEORIGIN" }, // no other site may show ours (or the admin) inside a frame
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ],
  }],
  // Keep `next dev` from writing an AGENTS.md into the repo (see also agentUpgrade below).
  agentRules: false,
  // Admin uploads images through Server Actions (already resized in the browser).
  experimental: { serverActions: { bodySizeLimit: "12mb" }, agentUpgrade: false },
  outputFileTracingRoot: path.resolve("."),
  output: "standalone",
  // Lets a second dev server (e.g. an editor preview) build into its own folder.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false });
