import type { Access, CollectionConfig, Field, FieldHook } from "payload";

/* ───── Access ───── */
export const isAdmin: Access = ({ req: { user } }) => (user as { role?: string } | null)?.role === "admin";
export const isStaff: Access = ({ req: { user } }) => Boolean(user);
export const anyone: Access = () => true;
/** Public sees published docs only; staff sees drafts too. */
export const publishedOrStaff: Access = ({ req: { user } }) => (user ? true : { _status: { equals: "published" } });

/* ───── Admin sidebar groups (bilingual) ───── */
export const G = {
  inbox: { en: "General", vi: "Chung" },
  home: { en: "General", vi: "Chung" },
  catalog: { en: "Products & services", vi: "Sản phẩm & dịch vụ" },
  content: { en: "News & projects", vi: "Tin tức & dự án" },
  company: { en: "About the company", vi: "Về công ty" },
  media: { en: "Media library", vi: "Thư viện" },
  settings: { en: "Administration", vi: "Quản trị" },
};

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
/** "Preview" button in the editor → opens the page on the website. */
export const previewAt = (path: string) => (doc: Record<string, unknown>, { locale }: { locale?: string }) =>
  doc?.slug ? `${SITE}/${locale === "vi" ? "vi" : "en"}${path}/${String(doc.slug)}` : `${SITE}/${locale === "vi" ? "vi" : "en"}${path}`;

/* ───── Revalidate the static website when content changes ───── */
async function revalidateSite(ctx?: Record<string, unknown>) {
  if (ctx?.disableRevalidate) return;
  try {
    const { revalidatePath } = await import("next/cache");
    revalidatePath("/", "layout");
  } catch {
    /* outside a Next.js request (e.g. seed script) */
  }
}
export const revalidateHooks: CollectionConfig["hooks"] = {
  afterChange: [async ({ doc, req }) => { await revalidateSite(req.context); return doc; }],
  afterDelete: [async ({ doc, req }) => { await revalidateSite(req.context); return doc; }],
};
export const globalRevalidate = {
  afterChange: [async ({ doc, req }: { doc: unknown; req: { context?: Record<string, unknown> } }) => { await revalidateSite(req.context); return doc; }],
};

/* ───── Fields ───── */
export const slugify = (v: string) =>
  v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const slugField = (from = "title"): Field => {
  const fill: FieldHook = ({ value, data }) => {
    if (typeof value === "string" && value) return slugify(value);
    const src = data?.[from];
    return typeof src === "string" ? slugify(src) : value;
  };
  return {
    name: "slug",
    type: "text",
    unique: true,
    index: true,
    label: { en: "Slug (URL)", vi: "Đường dẫn (slug)" },
    admin: { position: "sidebar", description: { en: "Auto-generated from the title if left empty.", vi: "Tự tạo từ tiêu đề nếu để trống." } },
    hooks: { beforeValidate: [fill] },
  };
};

export const orderField: Field = {
  name: "order",
  type: "number",
  defaultValue: 0,
  label: { en: "Sort order", vi: "Thứ tự" },
  admin: { position: "sidebar" },
};
