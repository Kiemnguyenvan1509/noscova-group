import type { Metadata } from "next";
import type { Seo } from "@/content/types";
import { SITE_URL, tr } from "./utils";

const url = (locale: string, path: string) => `${SITE_URL}/${locale}${path}`;

/** Canonical + language versions. For the home page, the default is the language choice screen at "/". */
export const alternates = (locale: string, path: string): Metadata["alternates"] => ({
  canonical: url(locale, path),
  languages: { en: url("en", path), vi: url("vi", path), "x-default": path ? url("en", path) : SITE_URL },
});

export function pageMeta(locale: string, path: string, title: string, description: string, image?: string, seo?: Seo): Metadata {
  // texts typed in the admin win over the page's own title, summary and photo
  const custom = seo && tr(seo.title, locale);
  if (custom) title = custom;
  description = (seo && tr(seo.description, locale)) || description;
  image = (seo && tr(seo.image, locale)) || image;
  return {
    title: custom ? { absolute: custom } : title,
    description,
    alternates: alternates(locale, path),
    // a page's openGraph replaces the layout's, so repeat the site-wide fields here
    openGraph: { siteName: "NOSCOVA GROUP", type: "website", locale: locale === "vi" ? "vi_VN" : "en_US", title, description, url: url(locale, path), images: image ? [image] : ["/images/hero-wall.webp"] },
  };
}
