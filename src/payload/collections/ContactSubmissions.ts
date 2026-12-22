import type { CollectionConfig } from "payload";
import { G, isAdmin, isStaff } from "../shared";

const L = (en: string, vi: string) => ({ en, vi });

/** Created only by the website's /api/contact route (server-side, overrideAccess). */
export const ContactSubmissions: CollectionConfig = {
  slug: "contact-submissions",
  trash: true,
  labels: { singular: L("Inquiry", "Liên hệ"), plural: L("Contact inquiries", "Hộp thư liên hệ") },
  admin: { useAsTitle: "name", defaultColumns: ["name", "company", "email", "interest", "status", "createdAt"], group: G.inbox, listSearchableFields: ["name", "email", "company"],
    description: L("Messages sent from the website contact form. Update the status as you follow up.", "Tin nhắn gửi từ form liên hệ trên website. Cập nhật trạng thái khi đã xử lý.") },
  defaultSort: "-createdAt",
  access: { create: () => false, read: isStaff, update: isStaff, delete: isAdmin },
  fields: [
    { type: "row", fields: [
      { name: "name", type: "text", required: true, label: L("Full name", "Họ tên"), admin: { readOnly: true } },
      { name: "company", type: "text", label: L("Company", "Công ty"), admin: { readOnly: true } },
    ] },
    { type: "row", fields: [
      { name: "email", type: "email", required: true, admin: { readOnly: true } },
      { name: "phone", type: "text", label: L("Phone", "Điện thoại"), admin: { readOnly: true } },
    ] },
    { type: "row", fields: [
      { name: "interest", type: "text", label: L("Area of interest", "Lĩnh vực quan tâm"), admin: { readOnly: true } },
      { name: "language", type: "text", label: L("Language", "Ngôn ngữ"), admin: { readOnly: true } },
    ] },
    { name: "message", type: "textarea", required: true, label: L("Message", "Nội dung"), admin: { readOnly: true } },
    {
      name: "status", type: "select", defaultValue: "new", label: L("Status", "Trạng thái"), admin: { position: "sidebar" },
      options: [
        { label: L("New", "Mới"), value: "new" },
        { label: L("In progress", "Đang xử lý"), value: "in_progress" },
        { label: L("Done", "Hoàn tất"), value: "done" },
        { label: L("Spam", "Spam"), value: "spam" },
      ],
    },
    { name: "assignee", type: "relationship", relationTo: "users", label: L("Assignee", "Người phụ trách"), admin: { position: "sidebar" } },
    { name: "notes", type: "textarea", label: L("Internal notes", "Ghi chú nội bộ") },
  ],
};
