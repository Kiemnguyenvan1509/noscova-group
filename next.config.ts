import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { withPayload } from "@payloadcms/next/withPayload";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  poweredByHeader: false,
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
