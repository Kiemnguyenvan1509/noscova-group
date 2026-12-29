import "server-only";
import { getAbout, getPayloadClient } from "@/lib/cms";
import { aboutDefaults } from "@/content/about";
import { overlay, pageDefaults } from "@/content/pages";
import type { AboutContent } from "@/content/types";
import { COLLECTIONS, GLOBALS, type CollectionDef, type FieldDef, type SectionDef } from "./schema";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Doc = Record<string, any>;
type Img = { id: number | string | null; url: string; width?: number; height?: number } | null;
export type GlobalSlug = "site-settings" | "about" | "pages" | "legal";
export type FormValue = Record<string, unknown>;

/* ───────── helpers ───────── */
const getPath = (o: Doc | undefined, path: string) => path.split(".").reduce<unknown>((a, k) => (a && typeof a === "object" ? (a as Doc)[k] : undefined), o);
function setPath(o: Doc, path: string, v: unknown) {
  const keys = path.split(".");
  let cur = o;
  keys.slice(0, -1).forEach((k) => { cur[k] = cur[k] && typeof cur[k] === "object" ? cur[k] : {}; cur = cur[k]; });
  cur[keys[keys.length - 1]] = v;
}
export const relUrl = (u: unknown) => {
  const s = typeof u === "string" ? u : "";
  if (!s) return "";
  try { return new URL(s, "http://local").pathname; } catch { return s; }
};
const toImg = (m: unknown): Img => (m && typeof m === "object" && "id" in m ? { id: (m as Doc).id, url: relUrl((m as Doc).sizes?.card?.url || (m as Doc).url), width: (m as Doc).width ?? undefined, height: (m as Doc).height ?? undefined } : null);
const isLoc = (v: unknown): v is { en?: unknown; vi?: unknown } => !!v && typeof v === "object" && !Array.isArray(v) && ("en" in (v as Doc) || "vi" in (v as Doc));
const loc = (v: unknown) => (isLoc(v) ? { en: v.en ?? null, vi: v.vi ?? null } : { en: v ?? null, vi: v ?? null });

const allFields = (sections: SectionDef[]) => sections.flatMap((s) => s.fields);

/* ───────── Payload doc → form value ───────── */
function fieldToForm(f: FieldDef, raw: unknown): unknown {
  switch (f.type) {
    case "image": return f.localized ? { en: toImg(loc(raw).en), vi: toImg(loc(raw).vi) } : toImg(raw);
    case "gallery": return (Array.isArray(raw) ? raw : []).map(toImg).filter(Boolean);
    case "relation": return raw && typeof raw === "object" ? (raw as Doc).id : raw ?? "";
    case "toggle": return !!raw;
    case "number": return raw === null || raw === undefined ? "" : String(raw);
    case "date": return typeof raw === "string" ? raw.slice(0, 10) : "";
    case "repeater":
      return (Array.isArray(raw) ? raw : []).map((row: Doc) => {
        const out: Doc = { id: row.id };
        for (const sf of f.fields ?? []) out[sf.name] = fieldToForm(sf, row[sf.name]);
        return out;
      });
    default: {
      if (f.localized) { const v = loc(raw); return { en: v.en ?? (f.type === "richtext" ? null : ""), vi: v.vi ?? (f.type === "richtext" ? null : "") }; }
      return raw ?? "";
    }
  }
}

export function docToForm(sections: SectionDef[], doc: Doc | null): FormValue {
  const out: FormValue = {};
  for (const f of allFields(sections)) out[f.name] = fieldToForm(f, doc ? getPath(doc, f.name) : undefined);
  return out;
}

/* ───────── form value → Payload data for one locale ───────── */
const emptyRich = (v: unknown) => !v || (typeof v === "object" && !JSON.stringify(v).includes('"text"') && !JSON.stringify(v).includes('"image"'));
const isEmpty = (f: FieldDef, v: unknown) => (f.type === "richtext" ? emptyRich(v) : v === null || v === undefined || (typeof v === "string" && v.trim() === ""));

/** Pick the value for `locale`; if that language is empty, fall back to the other one (website would fall back anyway). */
function pickLocale(f: FieldDef, v: unknown, locale: "en" | "vi") {
  const l = (v ?? {}) as { en?: unknown; vi?: unknown };
  const mine = l[locale];
  const other = l[locale === "en" ? "vi" : "en"];
  return isEmpty(f, mine) ? other ?? null : mine;
}

function fieldToData(f: FieldDef, v: unknown, locale: "en" | "vi", prevRows?: Doc[]): unknown {
  switch (f.type) {
    case "image": {
      const img = (f.localized ? pickLocale(f, v, locale) : v) as Img;
      return img?.id ?? null;
    }
    case "gallery": return (Array.isArray(v) ? (v as Img[]) : []).map((i) => i?.id).filter((id) => id !== undefined && id !== null);
    case "relation": return v === "" || v === undefined ? null : Number.isNaN(Number(v)) ? v : Number(v);
    case "select": return v || null;
    case "toggle": return !!v;
    case "number": return v === "" || v === null || v === undefined ? null : Number(v);
    case "date": return v ? new Date(String(v)).toISOString() : null;
    case "repeater":
      return (Array.isArray(v) ? v : []).map((row: Doc, i) => {
        const out: Doc = {};
        const id = row.id ?? prevRows?.[i]?.id;
        if (id) out.id = id;
        for (const sf of f.fields ?? []) out[sf.name] = fieldToData(sf, row[sf.name], locale);
        return out;
      });
    case "slug": return typeof v === "string" && v.trim() ? v.trim() : undefined;
    default: return f.localized ? pickLocale(f, v, locale) : typeof v === "string" ? v.trim() : v;
  }
}

export function formToData(sections: SectionDef[], value: FormValue, locale: "en" | "vi", prevDoc?: Doc) {
  const data: Doc = {};
  for (const f of allFields(sections)) {
    // non-localized fields are written once, with the English call
    const localizedSomewhere = f.localized || (f.type === "repeater" && (f.fields ?? []).some((s) => s.localized));
    if (locale === "vi" && !localizedSomewhere) continue;
    const prevRows = f.type === "repeater" ? (getPath(prevDoc, f.name) as Doc[] | undefined) : undefined;
    const d = fieldToData(f, value[f.name], locale, prevRows);
    if (d !== undefined) setPath(data, f.name, d);
  }
  return data;
}

/* ───────── validation (server side) ───────── */
export function validate(sections: SectionDef[], value: FormValue): Record<string, string> {
  const errors: Record<string, string> = {};
  const check = (f: FieldDef, v: unknown, key: string) => {
    if (f.type === "repeater") {
      (Array.isArray(v) ? v : []).forEach((row: Doc, i) => (f.fields ?? []).forEach((sf) => check(sf, row[sf.name], `${key}.${i}.${sf.name}`)));
      return;
    }
    if (f.localized) {
      const l = (v ?? {}) as { en?: unknown; vi?: unknown };
      if (f.required && isEmpty(f, l.en) && isEmpty(f, l.vi)) errors[key] = `Nhập ${f.label.toLowerCase()} (ít nhất một ngôn ngữ)`;
      for (const lang of ["en", "vi"] as const) {
        const s = l[lang];
        if (f.maxLength && typeof s === "string" && s.length > f.maxLength) errors[key] = `${f.label} tối đa ${f.maxLength} ký tự (${lang === "vi" ? "tiếng Việt" : "tiếng Anh"} đang ${s.length})`;
      }
      if (f.type === "image" && f.required && !(l.en || l.vi)) errors[key] = `Chọn ${f.label.toLowerCase()}`;
      return;
    }
    if (f.required && f.type !== "toggle" && isEmpty(f, f.type === "image" ? (v as Img)?.id : v)) {
      errors[key] = f.type === "image" ? `Chọn ${f.label.toLowerCase()}` : f.type === "relation" || f.type === "select" ? `Chọn ${f.label.toLowerCase()}` : `Nhập ${f.label.toLowerCase()}`;
    }
    if (f.maxLength && typeof v === "string" && v.length > f.maxLength) errors[key] = `${f.label} tối đa ${f.maxLength} ký tự`;
    if (f.type === "email" && typeof v === "string" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[key] = "Email chưa đúng định dạng";
    if (f.type === "number" && v !== "" && v !== null && v !== undefined && Number.isNaN(Number(v))) errors[key] = "Nhập một con số";
    if (f.type === "color" && typeof v === "string" && v.trim() && !/^#[0-9a-f]{6}$/i.test(v.trim())) errors[key] = "Mã màu gồm dấu # và 6 ký tự, ví dụ #F2EFE9";
    if (f.type === "slug" && typeof v === "string" && v && !/^[a-z0-9-]+$/.test(v)) errors[key] = "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang";
  };
  for (const f of allFields(sections)) check(f, value[f.name], f.name);
  return errors;
}

/* ───────── queries ───────── */
type ListRow = {
  id: number | string;
  title: string;
  image: string;
  status?: "published" | "draft";
  featured?: boolean;
  filter?: string;
  sub: string;
  updatedAt: string;
};

const titleOf = (def: CollectionDef, d: Doc) => {
  const t = d[def.titleField];
  if (isLoc(t)) return String(t.vi || t.en || "");
  return String(t ?? "");
};

export async function listDocs(def: CollectionDef): Promise<ListRow[]> {
  const payload = await getPayloadClient();
  const res = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: def.slug as any, locale: "all", depth: 1, limit: 500, pagination: false, draft: !!def.drafts,
    sort: def.defaultSort, overrideAccess: true,
  });
  const businesses = def.slug === "products" ? await payload.find({ collection: "businesses", locale: "vi", limit: 50, depth: 0, overrideAccess: true }) : null;
  return (res.docs as Doc[]).map((d) => {
    const img = def.imageField ? toImg(d[def.imageField]) : null;
    let sub = "";
    if (def.slug === "products") sub = String((businesses?.docs as Doc[] | undefined)?.find((b) => b.id === (d.business?.id ?? d.business))?.title ?? "");
    if (def.slug === "posts") sub = def.filter?.options.find((o) => o.value === d.category)?.label ?? "";
    if (def.slug === "projects") sub = `${loc(d.category).vi ?? ""} · ${d.year ?? ""}`;
    if (def.slug === "leadership") sub = String(loc(d.role).vi ?? "");
    if (def.slug === "milestones") sub = String(loc(d.text).vi ?? "");
    if (def.slug === "services" || def.slug === "businesses") sub = String(loc(d.short ?? d.text).vi ?? "");
    if (def.slug === "reviews") sub = String(loc(d.quote).vi || loc(d.quote).en || "");
    if (def.slug === "partners") sub = String(d.website ?? "");
    return {
      id: d.id,
      title: titleOf(def, d) || "(chưa có tên)",
      image: img?.url ?? "",
      status: def.drafts ? (d._status === "published" ? "published" : "draft") : undefined,
      featured: "featured" in d ? !!d.featured : undefined,
      filter: def.filter ? String(d[def.filter.field] ?? "") : undefined,
      sub,
      updatedAt: d.updatedAt,
    };
  });
}

export async function getDoc(def: CollectionDef, id: string) {
  const payload = await getPayloadClient();
  try {
    return (await payload.findByID({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: def.slug as any, id, locale: "all", depth: 1, draft: !!def.drafts, overrideAccess: true,
    })) as Doc;
  } catch {
    return null;
  }
}

export async function relationOptions(slug: string) {
  const payload = await getPayloadClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await payload.find({ collection: slug as any, locale: "vi", depth: 0, limit: 200, overrideAccess: true });
  return (res.docs as Doc[]).map((d) => ({ value: String(d.id), label: String(d.title ?? d.name ?? d.id), slug: d.slug ? String(d.slug) : undefined }));
}

/** `key` = a key of GLOBALS; several forms can edit the same document. */
export async function getSettingsDoc(key: string = "site-settings") {
  const slug = GLOBALS[key]?.slug;
  if (!slug) throw new Error(`Unknown global ${key}`);
  const payload = await getPayloadClient();
  const doc = (await payload.findGlobal({ slug: slug as GlobalSlug, locale: "all", depth: 1, overrideAccess: true })) as Doc;
  if (slug === "pages") return overlay(pageDefaults, doc, (v, url) => v ?? { id: null, url }) as Doc;
  return slug === "about" ? withAboutDefaults(doc, (await getAbout()).values) : doc;
}

/** First visit: show the text that is on the website now. Later: only stand in for photos that were never uploaded. */
function withAboutDefaults(doc: Doc, values: AboutContent["values"]): Doc {
  const pic = (url: string) => ({ id: null, url });
  const { hero, story, ...rest } = aboutDefaults;
  if (!isLoc(doc.hero?.title) || !(doc.hero.title.en || doc.hero.title.vi)) {
    return {
      ...rest,
      hero: { ...hero, image: pic(hero.image) },
      story: { ...story, image: pic(story.image) },
      values: values.map(({ n, ...v }) => ({ numeral: n, ...v })),
    };
  }
  return { ...doc, hero: { ...doc.hero, image: doc.hero.image ?? pic(hero.image) }, story: { ...doc.story, image: doc.story?.image ?? pic(story.image) } };
}

export async function counts() {
  const payload = await getPayloadClient();
  const c = async (collection: string, where?: Doc) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (await payload.count({ collection: collection as any, where, overrideAccess: true })).totalDocs;
  const [newInquiries, products, posts, drafts] = await Promise.all([
    c("contact-submissions", { status: { equals: "new" } }),
    c("products"),
    c("posts"),
    c("posts", { _status: { equals: "draft" } }),
  ]);
  return { newInquiries, products, posts, drafts };
}

/* ───────── media clean-up ───────── */
/** Delete media files that are no longer referenced anywhere (fields, settings, article bodies, trash included). */
export async function cleanupMedia(ids: (number | string)[]) {
  if (!ids.length) return;
  const payload = await getPayloadClient();
  const posts = await payload.find({ collection: "posts", locale: "all", depth: 0, limit: 500, trash: true, draft: true, overrideAccess: true });
  const legal = await payload.findGlobal({ slug: "legal", locale: "all", depth: 0, overrideAccess: true }).catch(() => ({})) as Doc;
  const bodies = JSON.stringify([...(posts.docs as Doc[]).map((p) => p.content), legal.privacy, legal.terms]);
  const settings = JSON.stringify(await Promise.all((["site-settings", "about", "pages"] as const).map((slug) => payload.findGlobal({ slug, locale: "all", depth: 0, overrideAccess: true }))));
  for (const id of ids) {
    try {
      let used = false;
      for (const def of COLLECTIONS) {
        const own = allFields(def.sections).flatMap((f) =>
          f.type === "repeater" ? (f.fields ?? []).filter((sf) => sf.type === "image").map((sf) => `${f.name}.${sf.name}`) : f.type === "image" || f.type === "gallery" ? [f.name] : []);
        const fields = [...new Set([def.imageField, "meta.image", ...own].filter(Boolean) as string[])];
        for (const field of fields) {
          const gallery = allFields(def.sections).some((f) => f.name === field && f.type === "gallery");
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const n = await payload.count({ collection: def.slug as any, where: { [field]: gallery ? { in: [id] } : { equals: id } }, trash: true, overrideAccess: true }).catch(() => ({ totalDocs: 0 }));
          if (n.totalDocs) { used = true; break; }
        }
        if (used) break;
      }
      if (!used) {
        const media = (await payload.findByID({ collection: "media", id, depth: 0, overrideAccess: true }).catch(() => null)) as Doc | null;
        if (!media) continue;
        const name = String(media.filename ?? "");
        if (name && (bodies.includes(name) || settings.includes(`"image":${id}`))) continue;
        await payload.delete({ collection: "media", id, overrideAccess: true });
      }
    } catch (e) {
      console.error("[admin] media cleanup failed", id, e);
    }
  }
}

export const imageIdsOf = (sections: SectionDef[], doc: Doc | null): (number | string)[] => {
  if (!doc) return [];
  const ids: (number | string)[] = [];
  const add = (v: unknown) => { const i = toImg(v); if (i?.id != null) ids.push(i.id); else if (typeof v === "number") ids.push(v); };
  for (const f of allFields(sections)) {
    if (f.type === "gallery") { (getPath(doc, f.name) as unknown[] ?? []).forEach(add); continue; }
    if (f.type === "repeater") {
      const pics = (f.fields ?? []).filter((sf) => sf.type === "image");
      for (const row of (getPath(doc, f.name) as Doc[] | undefined) ?? []) pics.forEach((sf) => add(row[sf.name]));
      continue;
    }
    if (f.type !== "image") continue;
    const v = getPath(doc, f.name);
    if (f.localized && isLoc(v)) { add(v.en); add(v.vi); } else add(v);
  }
  return ids;
};

/** Business slug → Vietnamese title, for the "area of interest" on inquiries. */
export async function interestLabels(): Promise<Record<string, string>> {
  const payload = await getPayloadClient();
  const res = await payload.find({ collection: "businesses", locale: "vi", depth: 0, limit: 50, pagination: false, sort: "order", overrideAccess: true });
  return Object.fromEntries(res.docs.map((b) => [String(b.slug), String(b.title)]));
}
