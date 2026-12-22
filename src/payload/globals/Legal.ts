import type { GlobalConfig } from "payload";
import { G, anyone, globalRevalidate, isAdmin } from "../shared";

const L = (en: string, vi: string) => ({ en, vi });

/** Privacy Policy and Terms of Use, shown in pop-ups from the site footer. Bodies are Tiptap JSON. */
export const Legal: GlobalConfig = {
  slug: "legal",
  label: L("Policies & terms", "Chính sách & điều khoản"),
  admin: { group: G.home },
  access: { read: anyone, update: isAdmin },
  hooks: globalRevalidate,
  fields: [
    { name: "privacy", type: "json", localized: true, label: L("Privacy Policy", "Chính sách bảo mật") },
    { name: "terms", type: "json", localized: true, label: L("Terms of Use", "Điều khoản sử dụng") },
    { name: "updated", type: "date", label: L("Last updated", "Ngày cập nhật") },
    { name: "cookieText", type: "textarea", localized: true, label: L("Cookie banner text", "Nội dung hộp đồng ý cookie") },
  ],
};
