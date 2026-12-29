import type { CollectionConfig } from "payload";
import { G, anyone, isStaff, orderField, previewAt, publishedOrStaff, revalidateHooks, slugField } from "../shared";

const staffWrite = { create: isStaff, update: isStaff, delete: isStaff };
const L = (en: string, vi: string) => ({ en, vi });

export const Businesses: CollectionConfig = {
  slug: "businesses",
  trash: true,
  labels: { singular: L("Business", "Lĩnh vực"), plural: L("Businesses", "Lĩnh vực kinh doanh") },
  admin: { useAsTitle: "title", defaultColumns: ["image", "index", "title", "updatedAt"], group: G.catalog, preview: previewAt("/our-businesses"),
    description: L("The business sectors shown on the website (Our Businesses page and homepage).", "Các lĩnh vực hiển thị ở trang Lĩnh vực kinh doanh và trang chủ.") },
  defaultSort: "order",
  access: { read: anyone, ...staffWrite },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", required: true, localized: true, label: L("Title", "Tên lĩnh vực") },
    { name: "index", type: "text", required: true, label: L("Number (e.g. 01)", "Số thứ tự hiển thị (vd 01)"), admin: { position: "sidebar" } },
    slugField("title"),
    orderField,
    { name: "short", type: "textarea", required: true, localized: true, label: L("Short description", "Mô tả ngắn") },
    { name: "description", type: "textarea", required: true, localized: true, label: L("Description", "Mô tả chi tiết") },
    {
      name: "capabilities",
      type: "array",
      label: L("Capabilities", "Năng lực"),
      admin: { description: L("3 short lines shown as bullet points.", "3 dòng ngắn hiển thị dạng gạch đầu dòng.") },
      labels: { singular: L("Capability", "Năng lực"), plural: L("Capabilities", "Năng lực") },
      fields: [{ name: "text", type: "text", required: true, localized: true, label: L("Text", "Nội dung") }],
    },
    { name: "notice", type: "textarea", localized: true, label: L("Notice / disclaimer", "Lưu ý"), admin: { description: L("Optional. Shown on the business page and its product pages.", "Không bắt buộc. Hiện ở trang lĩnh vực và trang sản phẩm thuộc lĩnh vực.") } },
    { name: "image", type: "upload", relationTo: "media", required: true, label: L("Image", "Ảnh"), admin: { description: L("Landscape photo, at least 1600px wide.", "Ảnh ngang, chiều rộng tối thiểu 1600px.") } },
  ],
};

export const Products: CollectionConfig = {
  slug: "products",
  trash: true,
  labels: { singular: L("Product", "Sản phẩm"), plural: L("Products", "Sản phẩm") },
  admin: { useAsTitle: "name", defaultColumns: ["image", "name", "business", "featured", "_status", "updatedAt"], group: G.catalog, preview: previewAt("/products-services"),
    description: L("Products shown on Products & Services. Save as draft, then click Publish to show it on the website.", "Sản phẩm hiển thị ở trang Sản phẩm & Dịch vụ. Có thể lưu nháp, bấm “Xuất bản” để hiện lên website.") },
  defaultSort: "order",
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrStaff, ...staffWrite },
  hooks: revalidateHooks,
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: L("Content", "Nội dung"),
          fields: [
            { name: "name", type: "text", required: true, label: L("Product name", "Tên sản phẩm") },
            { name: "category", type: "text", required: true, localized: true, label: L("Category label", "Nhãn danh mục") },
            { name: "short", type: "textarea", required: true, localized: true, label: L("Short description", "Mô tả ngắn") },
            { name: "description", type: "textarea", required: true, localized: true, label: L("Description", "Mô tả chi tiết") },
            {
              name: "specs",
              type: "array",
              label: L("Specifications", "Thông số"),
              labels: { singular: L("Specification", "Thông số"), plural: L("Specifications", "Thông số") },
              fields: [
                { type: "row", fields: [
                  { name: "label", type: "text", required: true, localized: true, label: L("Label", "Tên thông số") },
                  { name: "value", type: "text", required: true, localized: true, label: L("Value", "Giá trị") },
                ] },
              ],
            },
            {
              name: "variants",
              type: "array",
              label: L("Versions", "Phiên bản"),
              labels: { singular: L("Version", "Phiên bản"), plural: L("Versions", "Phiên bản") },
              fields: [
                { name: "name", type: "text", required: true, localized: true, label: L("Name", "Tên phiên bản") },
                { name: "image", type: "upload", relationTo: "media", label: L("Photo of this version", "Ảnh phiên bản này") },
              ],
            },
            {
              name: "colors",
              type: "array",
              label: L("Colours", "Màu sắc"),
              labels: { singular: L("Colour", "Màu"), plural: L("Colours", "Màu sắc") },
              fields: [
                { name: "name", type: "text", required: true, localized: true, label: L("Name", "Tên màu") },
                {
                  name: "hex", type: "text", required: true, label: L("Colour code", "Mã màu"),
                  validate: (v: unknown) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)) || "#RRGGBB",
                },
                { name: "image", type: "upload", relationTo: "media", label: L("Photo in this colour", "Ảnh máy màu này") },
              ],
            },
          ],
        },
        {
          label: L("Media", "Hình ảnh"),
          fields: [
            { name: "image", type: "upload", relationTo: "media", required: true, label: L("Cover image", "Ảnh đại diện") },
            { name: "gallery", type: "upload", relationTo: "media", hasMany: true, label: L("Gallery", "Thư viện ảnh") },
            { name: "brochure", type: "upload", relationTo: "media", label: L("Brochure (PDF)", "Tài liệu (PDF)") },
          ],
        },
      ],
    },
    slugField("name"),
    { name: "business", type: "relationship", relationTo: "businesses", required: true, label: L("Business", "Lĩnh vực"), admin: { position: "sidebar" } },
    { name: "featured", type: "checkbox", defaultValue: false, label: L("Featured", "Nổi bật"), admin: { position: "sidebar" } },
    orderField,
  ],
};

export const Services: CollectionConfig = {
  slug: "services",
  trash: true,
  labels: { singular: L("Service", "Dịch vụ"), plural: L("Services", "Dịch vụ") },
  admin: { useAsTitle: "title", defaultColumns: ["title", "icon", "order"], group: G.catalog, description: L("Services listed under “Beyond the product”.", "Các dịch vụ trong mục “Hơn cả một sản phẩm”.") },
  defaultSort: "order",
  access: { read: anyone, ...staffWrite },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", required: true, localized: true, label: L("Title", "Tên dịch vụ") },
    { name: "text", type: "textarea", required: true, localized: true, label: L("Description", "Mô tả") },
    {
      name: "icon", type: "select", required: true, defaultValue: "consult", label: L("Icon", "Biểu tượng"),
      options: [
        { label: L("Consultation", "Tư vấn"), value: "consult" },
        { label: L("Training", "Đào tạo"), value: "train" },
        { label: L("Warranty", "Bảo hành"), value: "shield" },
        { label: L("Distribution", "Phân phối"), value: "truck" },
      ],
      admin: { position: "sidebar" },
    },
    orderField,
  ],
};

export const Projects: CollectionConfig = {
  slug: "projects",
  trash: true,
  labels: { singular: L("Project", "Dự án"), plural: L("Projects", "Dự án") },
  admin: { useAsTitle: "title", defaultColumns: ["image", "title", "category", "year"], group: G.content, description: L("Featured projects on the Projects & Partners page and homepage.", "Dự án tiêu biểu ở trang Dự án & Đối tác và trang chủ.") },
  defaultSort: "order",
  access: { read: anyone, ...staffWrite },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", required: true, localized: true, label: L("Title", "Tên dự án") },
    { name: "category", type: "text", required: true, localized: true, label: L("Category", "Loại dự án") },
    { name: "excerpt", type: "textarea", localized: true, label: L("Summary", "Tóm tắt") },
    { name: "image", type: "upload", relationTo: "media", required: true, label: L("Image", "Ảnh"), admin: { description: L("Landscape photo, at least 1600px wide.", "Ảnh ngang, chiều rộng tối thiểu 1600px.") } },
    slugField("title"),
    { name: "year", type: "text", required: true, label: L("Year", "Năm"), admin: { position: "sidebar" } },
    orderField,
  ],
};

export const Partners: CollectionConfig = {
  slug: "partners",
  trash: true,
  labels: { singular: L("Partner", "Đối tác"), plural: L("Partners", "Đối tác") },
  admin: { useAsTitle: "name", defaultColumns: ["logo", "name", "website", "order"], group: G.content, description: L("Partner names/logos in the partner strip and grid.", "Tên và logo đối tác hiển thị ở dải đối tác.") },
  defaultSort: "order",
  access: { read: anyone, ...staffWrite },
  hooks: revalidateHooks,
  fields: [
    { name: "name", type: "text", required: true, label: L("Name", "Tên đối tác") },
    { name: "logo", type: "upload", relationTo: "media", label: L("Logo (SVG/PNG)", "Logo (SVG/PNG)") },
    { name: "website", type: "text", label: L("Website", "Website") },
    orderField,
  ],
};

export const Reviews: CollectionConfig = {
  slug: "reviews",
  trash: true,
  labels: { singular: L("Customer review", "Nhận xét"), plural: L("Customer reviews", "Nhận xét khách hàng") },
  admin: { useAsTitle: "name", defaultColumns: ["name", "product", "_status", "order"], group: G.content, description: L("Reviews in the row above the last block of the homepage.", "Nhận xét ở dải trượt ngang gần cuối trang chủ.") },
  defaultSort: "order",
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrStaff, ...staffWrite },
  hooks: revalidateHooks,
  fields: [
    { name: "name", type: "text", required: true, label: L("Customer name", "Tên khách hàng") },
    { name: "role", type: "text", localized: true, label: L("Position or company", "Chức vụ hoặc công ty") },
    { name: "quote", type: "textarea", required: true, localized: true, label: L("Review", "Nội dung nhận xét") },
    {
      name: "rating", type: "text", label: L("Stars (1–5)", "Số sao (1–5)"),
      validate: (v: unknown) => v === null || v === undefined || v === "" || /^[1-5]$/.test(String(v)) || "1–5",
    },
    { name: "product", type: "relationship", relationTo: "products", label: L("About product (empty = the brand)", "Về sản phẩm (trống = thương hiệu)") },
    { name: "photo", type: "upload", relationTo: "media", label: L("Portrait", "Ảnh đại diện") },
    orderField,
  ],
};

export const Posts: CollectionConfig = {
  slug: "posts",
  trash: true,
  labels: { singular: L("News article", "Bài viết"), plural: L("News", "Tin tức") },
  admin: { useAsTitle: "title", defaultColumns: ["image", "title", "category", "publishedAt", "_status"], group: G.content, preview: previewAt("/news"),
    description: L("News & events. The newest “Featured” article is shown at the top of the News page.", "Tin tức & sự kiện. Bài được đánh dấu “Nổi bật” mới nhất sẽ hiện đầu trang Tin tức.") },
  defaultSort: "-publishedAt",
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrStaff, ...staffWrite },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", required: true, localized: true, label: L("Title", "Tiêu đề") },
    { name: "excerpt", type: "textarea", required: true, localized: true, label: L("Excerpt", "Tóm tắt") },
    { name: "content", type: "json", localized: true, label: L("Content", "Nội dung"), admin: { description: L("Rich text document (Tiptap JSON) edited in the NOSCOVA admin.", "Nội dung bài (định dạng Tiptap JSON) soạn trong trang quản trị.") } },
    { name: "image", type: "upload", relationTo: "media", required: true, label: L("Cover image", "Ảnh bìa") },
    slugField("title"),
    {
      name: "category", type: "select", required: true, defaultValue: "company", label: L("Category", "Chuyên mục"), admin: { position: "sidebar" },
      options: [
        { label: L("Company", "Công ty"), value: "company" },
        { label: L("Products", "Sản phẩm"), value: "products" },
        { label: L("Events", "Sự kiện"), value: "events" },
        { label: L("Partnerships", "Hợp tác"), value: "partnerships" },
      ],
    },
    { name: "publishedAt", type: "date", required: true, defaultValue: () => new Date(), label: L("Publish date", "Ngày đăng"), admin: { position: "sidebar", date: { pickerAppearance: "dayOnly" } } },
    { name: "featured", type: "checkbox", defaultValue: false, label: L("Featured", "Nổi bật"), admin: { position: "sidebar" } },
  ],
};

export const Leadership: CollectionConfig = {
  slug: "leadership",
  trash: true,
  labels: { singular: L("Leader", "Lãnh đạo"), plural: L("Leadership", "Ban lãnh đạo") },
  admin: { useAsTitle: "name", defaultColumns: ["photo", "name", "role", "order"], group: G.company, description: L("Leadership portraits on the About page.", "Ban lãnh đạo hiển thị ở trang Về chúng tôi.") },
  defaultSort: "order",
  access: { read: anyone, ...staffWrite },
  hooks: revalidateHooks,
  fields: [
    { name: "name", type: "text", required: true, label: L("Name", "Họ tên") },
    { name: "role", type: "text", required: true, localized: true, label: L("Position", "Chức vụ") },
    { name: "photo", type: "upload", relationTo: "media", required: true, label: L("Portrait (3:4)", "Ảnh chân dung (3:4)") },
    orderField,
  ],
};

export const Milestones: CollectionConfig = {
  slug: "milestones",
  trash: true,
  labels: { singular: L("Milestone", "Cột mốc"), plural: L("Milestones", "Cột mốc") },
  admin: { useAsTitle: "year", defaultColumns: ["year", "text", "order"], group: G.company, description: L("Timeline on the About page.", "Dòng thời gian ở trang Về chúng tôi.") },
  defaultSort: "order",
  access: { read: anyone, ...staffWrite },
  hooks: revalidateHooks,
  fields: [
    { name: "year", type: "text", required: true, label: L("Year", "Năm") },
    { name: "text", type: "text", required: true, localized: true, label: L("Description", "Mô tả") },
    orderField,
  ],
};
