import type { Metadata } from "next";
import { SITE_URL } from "./utils";

export function pageMeta(locale: string, path: string, title: string, description: string, image?: string): Metadata {
  const url = (l: string) => `${SITE_URL}/${l}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url(locale), languages: { en: url("en"), vi: url("vi"), "x-default": url("en") } },
    // a page's openGraph replaces the layout's, so repeat the site-wide fields here
    openGraph: { siteName: "NOSCOVA GROUP", type: "website", locale: locale === "vi" ? "vi_VN" : "en_US", title, description, url: url(locale), images: image ? [image] : ["/images/hero-wall.webp"] },
  };
}
