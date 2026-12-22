import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  // Staging/test deployments (e.g. a test subdomain) set NOINDEX=1 so search engines skip them.
  if (process.env.NOINDEX === "1") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
