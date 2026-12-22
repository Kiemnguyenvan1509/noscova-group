import type { Metadata } from "next";
import { SITE_URL } from "./utils";

export function pageMeta(locale: string, path: string, title: string, description: string, image?: string): Metadata {
  const url = (l: string) => `${SITE_URL}/${l}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url(locale), languages: { en: url("en"), vi: url("vi"), "x-default": url("en") } },
    openGraph: { title, description, url: url(locale), images: image ? [image] : undefined },
  };
}
