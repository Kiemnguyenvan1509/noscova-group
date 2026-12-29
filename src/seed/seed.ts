/**
 * Seed the CMS with the sample content from src/content/data.ts.
 *   npm run seed            → seeds only if the database is empty
 *   SEED_FORCE=1 npm run seed → wipes the Noscova collections first
 */
import path from "node:path";
import { getPayload, type Payload } from "payload";
import config from "@payload-config";
import {
  businesses, heroSlides, leaders, milestones, partners, posts, products, projects, services, site, stats, testimonial, values,
} from "../content/data";
import type { L } from "../content/types";
import { seedLegal } from "./legal";

const ctx = { disableRevalidate: true };
const PUBLIC = path.resolve(process.cwd(), "public");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;

/** Tiptap document made of plain paragraphs. */
const richDoc = (paragraphs: string[]) => ({
  type: "doc",
  content: paragraphs.map((text) => ({ type: "paragraph", content: [{ type: "text", text }] })),
});

async function upsertMedia(payload: Payload, cacheMap: Map<string, number>, file: string, alt: L): Promise<number> {
  if (cacheMap.has(file)) return cacheMap.get(file)!;
  const created = await payload.create({
    collection: "media", locale: "en", context: ctx,
    data: { alt: alt.en },
    filePath: path.join(PUBLIC, file),
  });
  await payload.update({ collection: "media", id: created.id, locale: "vi", context: ctx, data: { alt: alt.vi } });
  cacheMap.set(file, created.id as number);
  return created.id as number;
}

/** Create in EN, then write the VI translation (keeping array row ids). */
async function createBilingual(payload: Payload, collection: string, en: Doc, vi: (created: Doc) => Doc) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = collection as any;
  const created = (await payload.create({ collection: c, locale: "en", context: ctx, data: en })) as Doc;
  await payload.update({ collection: c, id: created.id, locale: "vi", context: ctx, data: vi(created) });
  return created;
}

const COLLECTIONS = ["posts", "products", "businesses", "services", "projects", "partners", "leadership", "milestones"] as const;

async function run() {
  const payload = await getPayload({ config });
  const existing = await payload.count({ collection: "businesses" });
  if (existing.totalDocs > 0 && !process.env.SEED_FORCE) {
    payload.logger.info("Database already has content — skipping (set SEED_FORCE=1 to reseed).");
    process.exit(0);
  }
  if (process.env.SEED_FORCE) {
    for (const c of COLLECTIONS) await payload.delete({ collection: c, where: { id: { exists: true } }, context: ctx });
    await payload.delete({ collection: "media", where: { id: { exists: true } }, context: ctx });
  }

  // Admin user (optional — otherwise create the first user at /admin)
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    const u = await payload.count({ collection: "users", where: { email: { equals: email } } });
    if (!u.totalDocs) await payload.create({ collection: "users", data: { email, password, name: "Administrator", role: "admin" } });
  }

  const media = new Map<string, number>();
  const img = (file: string, alt: L) => upsertMedia(payload, media, file.replace(/^\//, "images/").replace("images/images/", "images/"), alt);

  // Businesses
  const bizIds: Record<string, number | string> = {};
  for (const [i, b] of businesses.entries()) {
    const image = await img(b.image, b.title);
    const d = await createBilingual(payload, "businesses",
      { title: b.title.en, index: b.index, slug: b.slug, order: i, short: b.short.en, description: b.description.en, capabilities: b.capabilities.map((c) => ({ text: c.en })), notice: b.notice?.en, image },
      (cr) => ({ title: b.title.vi, short: b.short.vi, description: b.description.vi, notice: b.notice?.vi, capabilities: cr.capabilities.map((row: Doc, k: number) => ({ id: row.id, text: b.capabilities[k].vi })) }),
    );
    bizIds[b.slug] = d.id;
  }

  // Products
  for (const [i, p] of products.entries()) {
    const image = await img(p.image, { en: p.name, vi: p.name });
    const gallery: number[] = [];
    for (const [k, g] of (p.gallery ?? []).entries()) gallery.push(await img(g, { en: `${p.name} — photo ${k + 2}`, vi: `${p.name} — ảnh ${k + 2}` }));
    const variants: { name: string; image: number | null }[] = [];
    for (const v of p.variants ?? []) variants.push({ name: v.name.en, image: v.image ? await img(v.image, { en: `${p.name}, ${v.name.en}`, vi: `${p.name}, ${v.name.vi}` }) : null });
    const colors: { name: string; hex: string; image: number | null }[] = [];
    for (const c of p.colors ?? []) colors.push({ name: c.name.en, hex: c.hex, image: c.image ? await img(c.image, { en: `${p.name}, ${c.name.en}`, vi: `${p.name}, ${c.name.vi}` }) : null });
    await createBilingual(payload, "products",
      { name: p.name, slug: p.slug, order: i, business: bizIds[p.business], featured: !!p.featured, gallery, category: p.category.en, short: p.short.en, description: p.description.en, specs: p.specs.map((s) => ({ label: s.label.en, value: s.value.en })), variants, colors, image, _status: "published" },
      (cr) => ({ category: p.category.vi, short: p.short.vi, description: p.description.vi, specs: cr.specs.map((row: Doc, k: number) => ({ id: row.id, label: p.specs[k].label.vi, value: p.specs[k].value.vi })), variants: (cr.variants ?? []).map((row: Doc, k: number) => ({ ...row, name: p.variants![k].name.vi })), colors: (cr.colors ?? []).map((row: Doc, k: number) => ({ ...row, name: p.colors![k].name.vi })), _status: "published" }),
    );
  }

  for (const [i, s] of services.entries())
    await createBilingual(payload, "services", { title: s.title.en, text: s.text.en, icon: s.icon, order: i }, () => ({ title: s.title.vi, text: s.text.vi }));

  for (const [i, p] of projects.entries()) {
    const image = await img(p.image, p.title);
    await createBilingual(payload, "projects",
      { title: p.title.en, slug: p.slug, category: p.category.en, excerpt: p.excerpt.en, year: p.year, image, order: i },
      () => ({ title: p.title.vi, category: p.category.vi, excerpt: p.excerpt.vi }));
  }

  for (const [i, name] of partners.entries())
    await payload.create({ collection: "partners", context: ctx, data: { name, order: i } });

  const catKey = (c: L) => ({ Events: "events", Company: "company", Products: "products", Partnerships: "partnerships" } as Record<string, string>)[c.en] ?? "company";
  for (const p of posts) {
    const image = await img(p.image, p.title);
    await createBilingual(payload, "posts",
      { title: p.title.en, slug: p.slug, excerpt: p.excerpt.en, content: richDoc((p.body ?? []).map((b) => b.en)), image, category: catKey(p.category), publishedAt: p.date, featured: !!p.featured, _status: "published" },
      () => ({ title: p.title.vi, excerpt: p.excerpt.vi, content: richDoc((p.body ?? []).map((b) => b.vi)), _status: "published" }));
  }

  for (const [i, l] of leaders.entries()) {
    const photo = await img(l.image, { en: `Portrait — ${l.role.en}`, vi: `Chân dung — ${l.role.vi}` });
    await createBilingual(payload, "leadership", { name: l.name, role: l.role.en, photo, order: i }, () => ({ role: l.role.vi }));
  }
  for (const [i, m] of milestones.entries())
    await createBilingual(payload, "milestones", { year: m.year, text: m.text.en, order: i }, () => ({ text: m.text.vi }));

  // Site settings (EN then VI with the same array row ids)
  const slides = [];
  for (const s of heroSlides) slides.push({ image: await img(s.image, s.title), eyebrow: s.eyebrow.en, title: s.title.en, text: s.text.en, hasLogo: !!s.hasLogo });
  const g = (await payload.updateGlobal({
    slug: "site-settings", locale: "en", context: ctx,
    data: {
      email: site.email, hotline: site.hotline, address: site.address.en, hours: site.hours.en,
      social: site.social, heroSlides: slides,
      stats: stats.map((s) => ({ value: s.value, suffix: s.suffix, label: s.label.en })),
      testimonial: { quote: testimonial.quote.en, author: testimonial.author, role: testimonial.role.en },
      values: values.map((v) => ({ numeral: v.n, title: v.title.en, text: v.text.en })),
    },
  })) as Doc;
  await payload.updateGlobal({
    slug: "site-settings", locale: "vi", context: ctx,
    data: {
      address: site.address.vi, hours: site.hours.vi,
      heroSlides: g.heroSlides.map((r: Doc, k: number) => ({ id: r.id, image: r.image?.id ?? r.image, eyebrow: heroSlides[k].eyebrow.vi, title: heroSlides[k].title.vi, text: heroSlides[k].text.vi, hasLogo: r.hasLogo })),
      stats: g.stats.map((r: Doc, k: number) => ({ id: r.id, value: r.value, suffix: r.suffix, label: stats[k].label.vi })),
      testimonial: { quote: testimonial.quote.vi, author: testimonial.author, role: testimonial.role.vi },
      values: g.values.map((r: Doc, k: number) => ({ id: r.id, numeral: r.numeral, title: values[k].title.vi, text: values[k].text.vi })),
    },
  });

  await seedLegal(payload, Boolean(process.env.SEED_FORCE));

  payload.logger.info(`Seed complete: ${media.size} media files, ${businesses.length} businesses, ${products.length} products, ${posts.length} posts.`);
  process.exit(0);
}

try {
  await run();
} catch (e) {
  console.error(e);
  process.exit(1);
}
