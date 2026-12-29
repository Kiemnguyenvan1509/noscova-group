import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import { aboutDefaults } from "@/content/about";
import { overlay, pageDefaults, type PagesContent } from "@/content/pages";
import type { AboutContent, Business, L, Leader, Milestone, Partner, Post, Product, Project, Review, Seo, Service, Settings } from "@/content/types";

/**
 * Data layer for the public website. Reads Payload with `locale: "all"`, so every
 * localized field comes back as { en, vi } — exactly the shape the UI uses.
 */
const client = cache(() => getPayload({ config }));

type Loc = string | { en?: string | null; vi?: string | null } | null | undefined;
const l = (v: Loc): L => (typeof v === "string" ? { en: v, vi: v } : { en: v?.en || v?.vi || "", vi: v?.vi || v?.en || "" });
/** Media URL as a same-origin path so next/image treats it as a local image. */
const src = (m: unknown): string => {
  const u = m && typeof m === "object" && "url" in m ? String((m as { url?: string }).url ?? "") : "";
  if (!u) return "";
  try {
    return new URL(u, "http://local").pathname;
  } catch {
    return u;
  }
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;

const POST_CATEGORIES: Record<string, L> = {
  company: { en: "Company", vi: "Công ty" },
  products: { en: "Products", vi: "Sản phẩm" },
  events: { en: "Events", vi: "Sự kiện" },
  partnerships: { en: "Partnerships", vi: "Hợp tác" },
};

const seo = (m: Doc | null | undefined): Seo => ({ title: l(m?.title), description: l(m?.description), image: l({ en: src(m?.image?.en), vi: src(m?.image?.vi) }) });

async function findAll(collection: string, extra: Doc = {}) {
  const payload = await client();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await payload.find({ collection: collection as any, locale: "all", depth: 1, limit: 200, pagination: false, ...extra });
  return res.docs as Doc[];
}

const toBusiness = (d: Doc): Business => ({
  slug: d.slug,
  index: d.index,
  title: l(d.title),
  short: l(d.short),
  description: l(d.description),
  capabilities: (d.capabilities ?? []).map((c: Doc) => l(c.text)),
  notice: d.notice && (d.notice.en || d.notice.vi) ? l(d.notice) : undefined,
  image: src(d.image),
  seo: seo(d.meta),
});

const toProduct = (d: Doc): Product => ({
  slug: d.slug,
  business: typeof d.business === "object" ? d.business?.slug : "",
  name: d.name,
  category: l(d.category),
  short: l(d.short),
  description: l(d.description),
  specs: (d.specs ?? []).map((s: Doc) => ({ label: l(s.label), value: l(s.value) })),
  image: src(d.image),
  variants: (d.variants ?? []).map((v: Doc) => ({ name: l(v.name), image: src(v.image) || undefined })),
  colors: (d.colors ?? []).map((c: Doc) => ({ name: l(c.name), hex: c.hex, image: src(c.image) || undefined })),
  gallery: (Array.isArray(d.gallery) ? d.gallery : []).map(src).filter(Boolean),
  featured: !!d.featured,
  seo: seo(d.meta),
});

const toPost = (d: Doc): Post => ({
  slug: d.slug,
  category: POST_CATEGORIES[d.category] ?? l(d.category),
  date: d.publishedAt,
  title: l(d.title),
  excerpt: l(d.excerpt),
  content: d.content ?? undefined,
  image: src(d.image),
  featured: !!d.featured,
  seo: seo(d.meta),
});

export const getBusinesses = cache(async () => (await findAll("businesses", { sort: "order" })).map(toBusiness));

export const getProducts = cache(async () =>
  (await findAll("products", { sort: "order", where: { _status: { equals: "published" } } })).map(toProduct),
);

export const getServices = cache(async (): Promise<Service[]> =>
  (await findAll("services", { sort: "order" })).map((d) => ({ icon: d.icon, title: l(d.title), text: l(d.text) })),
);

export const getProjects = cache(async (): Promise<Project[]> =>
  (await findAll("projects", { sort: "order" })).map((d) => ({
    slug: d.slug, category: l(d.category), year: d.year, title: l(d.title), excerpt: l(d.excerpt), image: src(d.image),
  })),
);

export const getPartners = cache(async (): Promise<Partner[]> =>
  (await findAll("partners", { sort: "order" })).map((d) => ({
    name: d.name, logo: src(d.logo) || undefined, website: /^https?:\/\//i.test(d.website ?? "") ? d.website : undefined,
  })),
);

export const getReviews = cache(async (): Promise<Review[]> =>
  (await findAll("reviews", { sort: "order", where: { _status: { equals: "published" } } })).map((d) => {
    const p = d.product && typeof d.product === "object" ? (d.product as Doc) : null;
    return {
      id: String(d.id), name: d.name, role: l(d.role), quote: l(d.quote), rating: Number(d.rating) || undefined, photo: src(d.photo) || undefined,
      product: p ? { name: p.name, slug: p._status === "published" && !p.deletedAt ? p.slug : undefined } : undefined,
    };
  }),
);

export const getPosts = cache(async () =>
  (await findAll("posts", { sort: "-publishedAt", where: { _status: { equals: "published" } } })).map(toPost),
);

export const getLeaders = cache(async (): Promise<Leader[]> =>
  (await findAll("leadership", { sort: "order" })).map((d) => ({ name: d.name, role: l(d.role), image: src(d.photo) })),
);

export const getMilestones = cache(async (): Promise<Milestone[]> =>
  (await findAll("milestones", { sort: "order" })).map((d) => ({ year: d.year, text: l(d.text) })),
);

export const getSettings = cache(async (): Promise<Settings> => {
  const payload = await client();
  const s = (await payload.findGlobal({ slug: "site-settings", locale: "all", depth: 1 })) as Doc;
  return {
    email: s.email ?? "",
    hotline: s.hotline ?? "",
    address: l(s.address),
    hours: l(s.hours),
    social: (s.social ?? []).map((x: Doc) => ({ label: x.label, name: x.name, href: x.href })),
    heroSlides: (s.heroSlides ?? []).map((x: Doc) => ({ image: src(x.image), eyebrow: l(x.eyebrow), title: l(x.title), text: l(x.text), hasLogo: !!x.hasLogo })),
    stats: (s.stats ?? []).map((x: Doc) => ({ value: Number(x.value ?? 0), suffix: x.suffix ?? "", label: l(x.label) })),
    ga4Id: /^G-[A-Z0-9]+$/i.test(s.ga4Id ?? "") ? s.ga4Id : undefined,
    gtmId: /^GTM-[A-Z0-9]+$/i.test(s.gtmId ?? "") ? s.gtmId : undefined,
  };
});

/** Text and photos of the other pages, edited in /admin/trang/*. */
export const getPages = cache(async (): Promise<PagesContent> => {
  const payload = await client();
  const g = await payload.findGlobal({ slug: "pages", locale: "all", depth: 1 });
  return overlay(pageDefaults, g, (v, fallback) => src(v) || fallback) as PagesContent;
});

/** "About us" page: the saved content, or the default text while nothing has been saved yet. */
export const getAbout = cache(async (): Promise<AboutContent> => {
  const payload = await client();
  const g = (await payload.findGlobal({ slug: "about", locale: "all", depth: 1 })) as Doc;
  const cards = (rows: Doc[] = []) => rows.map((x) => ({ n: x.numeral, title: l(x.title), text: l(x.text) }));
  if (!l(g.hero?.title).en) {
    // the vision/mission/values cards used to be edited in the site settings
    const s = (await payload.findGlobal({ slug: "site-settings", locale: "all", depth: 0 })) as Doc;
    return s.values?.length ? { ...aboutDefaults, values: cards(s.values) } : aboutDefaults;
  }
  const head = (x: Doc = {}) => ({ eyebrow: l(x.eyebrow), title: l(x.title) });
  return {
    hero: { ...head(g.hero), text: l(g.hero.text), image: src(g.hero.image) || aboutDefaults.hero.image },
    story: {
      ...head(g.story), text: l(g.story?.text), image: src(g.story?.image) || aboutDefaults.story.image,
      stats: (g.story?.stats ?? []).map((x: Doc) => ({ value: Number(x.value ?? 0), suffix: x.suffix ?? "", label: l(x.label) })),
    },
    vision: head(g.vision),
    values: cards(g.values),
    journey: head(g.journey),
    team: { ...head(g.team), text: l(g.team?.text) },
    cta: { ...head(g.cta), text: l(g.cta?.text), button: l(g.cta?.button) },
  };
});

/** Who gets an email when the contact form is sent (admin → site settings), else CONTACT_TO from the environment. */
export async function contactRecipients(): Promise<string[]> {
  const payload = await client();
  const s = (await payload.findGlobal({ slug: "site-settings", depth: 0 })) as Doc;
  return String(s.contactRecipients || process.env.CONTACT_TO || "").split(/[,;\s]+/).filter((x) => x.includes("@"));
}

/** Server-side create used by the contact API route. */
export async function createInquiry(data: Doc) {
  const payload = await client();
  return payload.create({ collection: "contact-submissions", data: data as never, overrideAccess: true, draft: false });
}

export async function getPayloadClient() {
  return client();
}

type LegalDocs = { privacy: { en?: unknown; vi?: unknown }; terms: { en?: unknown; vi?: unknown }; updated: string | null; cookieText: L };

/** Privacy Policy / Terms of Use bodies (Tiptap JSON per locale). */
export const getLegal = cache(async (): Promise<LegalDocs> => {
  const payload = await client();
  const g = (await payload.findGlobal({ slug: "legal", locale: "all", depth: 0 })) as Doc;
  const both = (v: unknown) => (v && typeof v === "object" && ("en" in v || "vi" in v) ? (v as { en?: unknown; vi?: unknown }) : {});
  return { privacy: both(g.privacy), terms: both(g.terms), updated: g.updated ?? null, cookieText: l(g.cookieText) };
});
