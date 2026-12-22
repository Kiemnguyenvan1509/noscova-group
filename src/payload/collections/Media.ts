import type { CollectionConfig } from "payload";
import { G, anyone, isStaff, revalidateHooks } from "../shared";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: { en: "Media", vi: "Tệp" }, plural: { en: "Media Library", vi: "Thư viện media" } },
  admin: { group: G.media, defaultColumns: ["filename", "alt", "updatedAt"], description: { en: "All images and PDFs. Drag files in to upload; always fill in the description.", vi: "Toàn bộ ảnh và PDF. Kéo thả để tải lên, nhớ điền mô tả ảnh." } },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  upload: {
    staticDir: "media",
    mimeTypes: ["image/*", "application/pdf"],
    focalPoint: true,
    imageSizes: [
      { name: "thumbnail", width: 480 },
      { name: "card", width: 960 },
      { name: "hero", width: 1920 },
    ],
    adminThumbnail: "thumbnail",
    formatOptions: { format: "webp", options: { quality: 82 } },
  },
  hooks: revalidateHooks,
  fields: [
    {
      name: "alt",
      type: "text",
      localized: true,
      required: true,
      label: { en: "Alt text", vi: "Mô tả ảnh (alt)" },
      admin: { description: { en: "Describe the image for accessibility & SEO.", vi: "Mô tả ảnh cho người khiếm thị và SEO." } },
    },
  ],
};
