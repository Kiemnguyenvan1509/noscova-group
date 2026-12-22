import type { MetadataRoute } from "next";
import { getBusinesses, getPosts, getProducts } from "@/lib/cms";
import { SITE_URL } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [businesses, posts, products] = await Promise.all([getBusinesses(), getPosts(), getProducts()]);
  const paths = [
    "", "/about-us", "/our-businesses", "/products-services", "/projects-partners", "/news", "/contact",
    ...businesses.map((b) => `/our-businesses/${b.slug}`),
    ...products.map((p) => `/products-services/${p.slug}`),
    ...posts.map((p) => `/news/${p.slug}`),
  ];
  return paths.map((p) => ({
    url: `${SITE_URL}/en${p}`,
    lastModified: new Date(),
    alternates: { languages: { en: `${SITE_URL}/en${p}`, vi: `${SITE_URL}/vi${p}` } },
  }));
}
