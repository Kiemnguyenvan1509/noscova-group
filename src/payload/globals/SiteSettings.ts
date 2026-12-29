import type { GlobalConfig } from "payload";
import { G, anyone, globalRevalidate, isAdmin } from "../shared";

const L = (en: string, vi: string) => ({ en, vi });

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: L("Site settings", "Cài đặt website"),
  admin: { group: G.home, description: L("Homepage banner, key figures, company contact details and integrations.", "Banner trang chủ, số liệu nổi bật, thông tin liên hệ công ty và tích hợp.") },
  access: { read: anyone, update: isAdmin },
  hooks: globalRevalidate,
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: L("Company info", "Thông tin công ty"),
          fields: [
            { type: "row", fields: [
              { name: "email", type: "email", required: true },
              { name: "hotline", type: "text", required: true, label: L("Hotline", "Hotline") },
            ] },
            { name: "address", type: "text", localized: true, required: true, label: L("Address", "Địa chỉ") },
            { name: "hours", type: "textarea", localized: true, label: L("Working hours", "Giờ làm việc") },
            {
              name: "social", type: "array", label: L("Social links", "Mạng xã hội"),
              fields: [{ type: "row", fields: [
                { name: "label", type: "text", required: true, label: L("Short label (FB)", "Ký hiệu (FB)") },
                { name: "name", type: "text", required: true, label: L("Name", "Tên") },
                { name: "href", type: "text", required: true, label: "URL" },
              ] }],
            },
          ],
        },
        {
          label: L("Homepage", "Trang chủ"),
          fields: [
            {
              name: "heroSlides", type: "array", label: L("Hero slides", "Slide banner"), minRows: 1,
                            fields: [
                { name: "image", type: "upload", relationTo: "media", required: true, label: L("Background image", "Ảnh nền") },
                { name: "eyebrow", type: "text", localized: true, label: L("Eyebrow", "Dòng nhỏ phía trên") },
                { name: "title", type: "text", localized: true, required: true, label: L("Title", "Tiêu đề") },
                { name: "text", type: "textarea", localized: true, label: L("Text", "Mô tả") },
                { name: "hasLogo", type: "checkbox", defaultValue: false, label: L("The photo shows the logo", "Ảnh có sẵn logo") },
              ],
            },
            {
              name: "stats", type: "array", label: L("Key figures", "Số liệu nổi bật"),
              fields: [{ type: "row", fields: [
                { name: "value", type: "number", required: true, label: L("Value", "Giá trị") },
                { name: "suffix", type: "text", label: L("Suffix (+, K+)", "Hậu tố (+, K+)") },
                { name: "label", type: "text", localized: true, required: true, label: L("Label", "Nhãn") },
              ] }],
            },
            {
              // no longer used (replaced by the "reviews" collection); kept so the database columns stay as they are
              name: "testimonial", type: "group", label: L("Testimonial", "Lời chứng thực"),
              fields: [
                { name: "quote", type: "textarea", localized: true, label: L("Quote", "Trích dẫn") },
                { type: "row", fields: [
                  { name: "author", type: "text", label: L("Author", "Người nói") },
                  { name: "role", type: "text", localized: true, label: L("Role", "Chức vụ") },
                ] },
              ],
            },
          ],
        },
        {
          label: L("About", "Giới thiệu"),
          fields: [{
            name: "values", type: "array", label: L("Vision · Mission · Values", "Tầm nhìn · Sứ mệnh · Giá trị"), maxRows: 3,
            fields: [
              { name: "numeral", type: "text", required: true, label: L("Numeral (I, II…)", "Số La Mã") },
              { name: "title", type: "text", localized: true, required: true, label: L("Title", "Tiêu đề") },
              { name: "text", type: "textarea", localized: true, required: true, label: L("Text", "Nội dung") },
            ],
          }],
        },
        {
          label: L("Integrations", "Tích hợp"),
          fields: [
            { name: "contactRecipients", type: "text", access: { read: ({ req }) => Boolean(req.user) }, label: L("Contact form recipients (comma separated)", "Email nhận liên hệ (phân cách bằng dấu phẩy)") },
            { type: "row", fields: [
              { name: "ga4Id", type: "text", label: "GA4 Measurement ID" },
              { name: "gtmId", type: "text", label: "GTM Container ID" },
            ] },
          ],
        },
      ],
    },
  ],
};
