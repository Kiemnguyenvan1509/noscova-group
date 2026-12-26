"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getPayloadClient } from "@/lib/cms";
import { clearTokenCookie, requireAdmin, requireRole, setTokenCookie } from "./auth";
import { cleanupMedia, formToData, getDoc, getSettingsDoc, imageIdsOf, validate, type Doc, type FormValue } from "./data";
import { COLLECTIONS, findCollection, findCollectionBySlug, GLOBALS } from "./schema";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const CHECK = "Vui lòng kiểm tra lại các ô được đánh dấu";
const refreshSite = () => { try { revalidatePath("/", "layout"); } catch { /* noop */ } };

/** Payload validation errors → { field: message } so the form highlights the right input. */
function payloadFieldErrors(err: unknown): Record<string, string> | undefined {
  const data = (err as { data?: { errors?: { path?: string; message?: string }[] } })?.data;
  if (!data?.errors?.length) return undefined;
  return Object.fromEntries(data.errors.map((e) => [String(e.path ?? ""), "Giá trị chưa hợp lệ hoặc bị trùng"]));
}

/* ───────── session ───────── */
export async function loginAction(_: unknown, formData: FormData): Promise<{ error?: string }> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Nhập email và mật khẩu" };
  try {
    const payload = await getPayloadClient();
    const res = await payload.login({ collection: "users", data: { email, password } });
    if (!res.token) return { error: "Sai tài khoản hoặc mật khẩu" };
    await setTokenCookie(res.token, res.exp);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (/locked/i.test(msg)) return { error: "Tài khoản tạm khoá 10 phút do đăng nhập sai nhiều lần" };
    return { error: "Sai tài khoản hoặc mật khẩu" };
  }
  redirect("/admin");
}

export async function logoutAction(reason?: string) {
  await clearTokenCookie();
  redirect(`/admin/dang-nhap${reason ? `?ly-do=${reason}` : ""}`);
}

/* ───────── documents ───────── */
export async function saveDocAction(
  key: string,
  id: string | null,
  value: FormValue,
  mode: "save" | "draft" | "publish" = "save",
): Promise<ActionResult<{ id: string; status?: string }>> {
  await requireAdmin();
  const def = findCollection(key);
  if (!def) return { ok: false, error: "Không tìm thấy mục nội dung" };
  try {
    const errors = validate(def.sections, value);
    if (Object.keys(errors).length) return { ok: false, error: CHECK, fieldErrors: errors };

    const payload = await getPayloadClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const collection = def.slug as any;
    const before = id ? await getDoc(def, id) : null;
    const draft = def.drafts ? mode === "draft" : undefined;
    const status = def.drafts ? (mode === "publish" ? "published" : mode === "draft" ? "draft" : before?._status ?? "draft") : undefined;

    const en = formToData(def.sections, value, "en", before ?? undefined);
    if (status) en._status = status;
    const saved = (id
      ? await payload.update({ collection, id, locale: "en", data: en, draft, overrideAccess: true })
      : await payload.create({ collection, locale: "en", data: en, draft, overrideAccess: true })) as Doc;

    const vi = formToData(def.sections, value, "vi", saved);
    if (status) vi._status = status;
    if (Object.keys(vi).length) await payload.update({ collection, id: saved.id, locale: "vi", data: vi, draft, overrideAccess: true });

    // remove images that were replaced and are no longer used anywhere
    const after = await getDoc(def, String(saved.id));
    const removed = imageIdsOf(def.sections, before).filter((x) => !imageIdsOf(def.sections, after).includes(x));
    cleanupMedia(removed).catch((e) => console.error("[admin] cleanup", e));

    refreshSite();
    const message = !def.drafts
      ? "Đã lưu — website đã cập nhật"
      : status === "published" ? "Đã lưu — đang hiện trên website" : `Đã lưu nháp (khách chưa thấy ${def.noun} này)`;
    return { ok: true, data: { id: String(saved.id), status }, message };
  } catch (err) {
    console.error("[admin] save failed", err);
    const fieldErrors = payloadFieldErrors(err);
    if (fieldErrors) return { ok: false, error: "Có ô bị trùng hoặc chưa hợp lệ (ví dụ đường dẫn đã có)", fieldErrors };
    return { ok: false, error: "Máy chủ gặp lỗi khi lưu — thử lại sau ít phút; nếu vẫn lỗi, báo kỹ thuật" };
  }
}

export async function unpublishAction(key: string, id: string): Promise<ActionResult> {
  await requireAdmin();
  const def = findCollection(key);
  if (!def?.drafts) return { ok: false, error: "Mục này không có chế độ nháp" };
  try {
    const payload = await getPayloadClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await payload.update({ collection: def.slug as any, id, data: { _status: "draft" }, overrideAccess: true });
    refreshSite();
    return { ok: true, message: `Đã gỡ về nháp — khách không còn thấy ${def.noun} này` };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Không gỡ được, thử lại sau" };
  }
}

export async function quickToggleAction(key: string, id: string, field: "featured", value: boolean): Promise<ActionResult> {
  await requireAdmin();
  const def = findCollection(key);
  // the type is not enforced on calls from the browser, so check the field again here
  if (!def || field !== "featured") return { ok: false, error: "Không tìm thấy mục nội dung" };
  try {
    const payload = await getPayloadClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await payload.update({ collection: def.slug as any, id, data: { [field]: !!value }, overrideAccess: true });
    refreshSite();
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Không cập nhật được" };
  }
}

/* ───────── trash ───────── */
/** Only content collections and the inbox can go through the trash (never users or media). */
const TRASHABLE = new Set([...COLLECTIONS.map((c) => c.slug), "contact-submissions"]);

export async function trashDocAction(key: string, id: string): Promise<ActionResult> {
  await requireAdmin();
  const def = findCollection(key) ?? (key === "lien-he" ? { slug: "contact-submissions", noun: "liên hệ" } : null);
  if (!def) return { ok: false, error: "Không tìm thấy mục nội dung" };
  try {
    const payload = await getPayloadClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await payload.update({ collection: def.slug as any, id, data: { deletedAt: new Date().toISOString() }, overrideAccess: true });
    refreshSite();
    return { ok: true, message: "Đã chuyển vào thùng rác — có thể khôi phục trong 30 ngày" };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Không xoá được, thử lại sau" };
  }
}

export async function restoreDocAction(slug: string, id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!TRASHABLE.has(slug)) return { ok: false, error: "Không tìm thấy mục nội dung" };
  try {
    const payload = await getPayloadClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await payload.update({ collection: slug as any, id, data: { deletedAt: null }, trash: true, overrideAccess: true });
    refreshSite();
    return { ok: true, message: "Đã khôi phục" };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Không khôi phục được (có thể đường dẫn đã bị dùng) — thử lại sau" };
  }
}

export async function deleteForeverAction(slug: string, id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!TRASHABLE.has(slug)) return { ok: false, error: "Không tìm thấy mục nội dung" };
  try {
    const payload = await getPayloadClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const doc = (await payload.findByID({ collection: slug as any, id, trash: true, depth: 0, locale: "all", overrideAccess: true })) as Doc;
    // only items already in the trash can be deleted for good
    if (!doc?.deletedAt) return { ok: false, error: "Mục này không nằm trong thùng rác" };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await payload.delete({ collection: slug as any, id, trash: true, overrideAccess: true });
    const def = findCollectionBySlug(slug);
    if (def) cleanupMedia(imageIdsOf(def.sections, doc)).catch(() => {});
    return { ok: true, message: "Đã xoá vĩnh viễn" };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Không xoá được, thử lại sau" };
  }
}

/* ───────── media upload ───────── */
export async function uploadImageAction(formData: FormData): Promise<ActionResult<{ id: number | string; url: string; width?: number; height?: number }>> {
  await requireAdmin();
  const file = formData.get("file");
  const alt = String(formData.get("alt") ?? "").trim() || "Ảnh NOSCOVA";
  if (!(file instanceof File) || !file.size) return { ok: false, error: "Chưa chọn ảnh" };
  if (!/^image\//.test(file.type)) return { ok: false, error: "Chỉ nhận file ảnh (JPG, PNG, WebP)" };
  if (file.size > 12 * 1024 * 1024) return { ok: false, error: "Ảnh quá lớn (tối đa 12 MB)" };
  try {
    const payload = await getPayloadClient();
    const media = (await payload.create({
      collection: "media",
      locale: "en",
      data: { alt },
      file: { data: Buffer.from(await file.arrayBuffer()), mimetype: file.type, name: file.name || "image.jpg", size: file.size },
      overrideAccess: true,
    })) as Doc;
    await payload.update({ collection: "media", id: media.id, locale: "vi", data: { alt }, overrideAccess: true });
    const url = media.sizes?.card?.url || media.url;
    return { ok: true, data: { id: media.id, url: new URL(url, "http://local").pathname, width: media.width ?? undefined, height: media.height ?? undefined } };
  } catch (e) {
    console.error("[admin] upload failed", e);
    return { ok: false, error: "Không tải được ảnh lên — thử ảnh khác hoặc thử lại sau" };
  }
}

/* ───────── site settings ───────── */
export async function saveSettingsAction(value: FormValue, slug: string = "site-settings"): Promise<ActionResult> {
  const def = GLOBALS[slug];
  await (def?.staff ? requireAdmin() : requireRole("admin"));
  if (!def) return { ok: false, error: "Không tìm thấy trang cần lưu" };
  try {
    const errors = validate(def.sections, value);
    if (Object.keys(errors).length) return { ok: false, error: CHECK, fieldErrors: errors };
    const payload = await getPayloadClient();
    const gslug = slug as "site-settings" | "about" | "legal";
    const before = await getSettingsDoc(slug);
    const saved = (await payload.updateGlobal({ slug: gslug, locale: "en", data: formToData(def.sections, value, "en", before), overrideAccess: true })) as Doc;
    await payload.updateGlobal({ slug: gslug, locale: "vi", data: formToData(def.sections, value, "vi", saved), overrideAccess: true });
    refreshSite();
    return { ok: true, message: "Đã lưu — website đã cập nhật" };
  } catch (e) {
    console.error("[admin] settings", e);
    return { ok: false, error: "Máy chủ gặp lỗi khi lưu — thử lại sau ít phút" };
  }
}

/* ───────── inbox ───────── */
export async function updateInquiryAction(id: string, data: { status?: string; notes?: string }): Promise<ActionResult> {
  await requireAdmin();
  try {
    const allowed = ["new", "in_progress", "done", "spam"] as const;
    type St = (typeof allowed)[number];
    const status = allowed.includes(data.status as St) ? (data.status as St) : undefined;
    const payload = await getPayloadClient();
    await payload.update({ collection: "contact-submissions", id, data: { status, notes: (data.notes ?? "").slice(0, 5000) }, overrideAccess: true });
    return { ok: true, message: "Đã lưu" };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Không lưu được, thử lại sau" };
  }
}

/* ───────── accounts ───────── */
export async function createUserAction(input: { name: string; email: string; password: string; role: string }): Promise<ActionResult> {
  await requireRole("admin");
  const fieldErrors: Record<string, string> = {};
  if (!input.name?.trim()) fieldErrors.name = "Nhập họ tên";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email ?? "")) fieldErrors.email = "Email chưa đúng định dạng";
  if ((input.password ?? "").length < 8) fieldErrors.password = "Mật khẩu tối thiểu 8 ký tự";
  if (Object.keys(fieldErrors).length) return { ok: false, error: CHECK, fieldErrors };
  try {
    const payload = await getPayloadClient();
    await payload.create({ collection: "users", data: { name: input.name.trim(), email: input.email.trim(), password: input.password, role: input.role === "admin" ? "admin" : "editor" }, overrideAccess: true });
    return { ok: true, message: "Đã thêm tài khoản" };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Không thêm được — email có thể đã được dùng", fieldErrors: { email: "Email đã có tài khoản" } };
  }
}

export async function deleteUserAction(id: string): Promise<ActionResult> {
  const me = await requireRole("admin");
  if (String(me.id) === String(id)) return { ok: false, error: "Không thể xoá tài khoản đang đăng nhập" };
  try {
    const payload = await getPayloadClient();
    await payload.delete({ collection: "users", id, overrideAccess: true });
    return { ok: true, message: "Đã xoá tài khoản" };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Không xoá được" };
  }
}

export async function changePasswordAction(input: { current: string; next: string }): Promise<ActionResult> {
  const me = await requireAdmin();
  if ((input.next ?? "").length < 8) return { ok: false, error: CHECK, fieldErrors: { next: "Mật khẩu mới tối thiểu 8 ký tự" } };
  try {
    const payload = await getPayloadClient();
    await payload.login({ collection: "users", data: { email: me.email, password: input.current } });
  } catch {
    return { ok: false, error: CHECK, fieldErrors: { current: "Mật khẩu hiện tại chưa đúng" } };
  }
  try {
    const payload = await getPayloadClient();
    await payload.update({ collection: "users", id: me.id, data: { password: input.next }, overrideAccess: true });
    return { ok: true, message: "Đã đổi mật khẩu" };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Không đổi được mật khẩu, thử lại sau" };
  }
}
