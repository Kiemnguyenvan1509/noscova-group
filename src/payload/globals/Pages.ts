import type { Field, GlobalConfig } from "payload";
import { isText, pageDefaults } from "@/content/pages";
import { G, anyone, globalRevalidate, isStaff } from "../shared";

/** One field per entry of `pageDefaults`: adding an entry there adds a column here (needs a SQL file in scripts/sql). */
const fieldsOf = (node: Record<string, unknown>): Field[] =>
  Object.entries(node).map(([name, v]): Field => {
    if (name === "image") return { name, type: "upload", relationTo: "media" };
    if (isText(v)) return { name, type: "textarea", localized: true };
    if (typeof v === "number") return { name, type: "number" };
    if (typeof v === "string") return { name, type: "text" };
    return { name, type: "group", fields: fieldsOf(v as Record<string, unknown>) };
  });

/** Text and photos of the main pages, edited in /admin/trang/*. */
export const Pages: GlobalConfig = {
  slug: "pages",
  label: { en: "Page content", vi: "Nội dung các trang" },
  admin: { group: G.home },
  access: { read: anyone, update: isStaff },
  hooks: globalRevalidate,
  fields: fieldsOf(pageDefaults),
};
