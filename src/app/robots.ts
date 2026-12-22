import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  // Test deployments (e.g. *.vercel.app) set NOINDEX=1 so Google doesn't index them.
  if (process.env.NOINDEX === "1") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
