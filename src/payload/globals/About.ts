import type { Field, GlobalConfig } from "payload";
import { G, anyone, globalRevalidate, isStaff } from "../shared";

const L = (en: string, vi: string) => ({ en, vi });
const eyebrow: Field = { name: "eyebrow", type: "text", localized: true, label: L("Eyebrow", "Dòng nhỏ phía trên") };
const title: Field = { name: "title", type: "textarea", localized: true, label: L("Title", "Tiêu đề") };
const text: Field = { name: "text", type: "textarea", localized: true, label: L("Text", "Mô tả") };
const image: Field = { name: "image", type: "upload", relationTo: "media", label: L("Image", "Ảnh") };

/** "About us" page. Empty until first saved; the site then uses src/content/about.ts. */
export const About: GlobalConfig = {
  slug: "about",
  label: L("About us page", "Trang Về chúng tôi"),
  admin: { group: G.company },
  access: { read: anyone, update: isStaff },
  hooks: globalRevalidate,
  fields: [
    { name: "hero", type: "group", fields: [eyebrow, title, text, image] },
    {
      name: "story", type: "group",
      fields: [
        eyebrow, title, text, image,
        {
          name: "stats", type: "array",
          fields: [
            { name: "value", type: "number", required: true },
            { name: "suffix", type: "text" },
            { name: "label", type: "text", localized: true },
          ],
        },
      ],
    },
    { name: "vision", type: "group", fields: [eyebrow, title] },
    {
      name: "values", type: "array",
      fields: [{ name: "numeral", type: "text", required: true }, title, text],
    },
    { name: "journey", type: "group", fields: [eyebrow, title] },
    { name: "team", type: "group", fields: [eyebrow, title, text] },
    { name: "cta", type: "group", fields: [eyebrow, title, text, { name: "button", type: "text", localized: true }] },
  ],
};
