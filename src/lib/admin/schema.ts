/**
 * Admin content definitions. One generic list + form engine reads these, so every
 * content type behaves the same way (search, filters, bilingual tabs, save bar, trash).
 * Shared by server and client — keep it free of server-only imports.
 */

import { PAGE_FORMS } from "./pages";

export type FieldType =
  | "text" | "textarea" | "number" | "select" | "toggle" | "image" | "gallery" | "relation" | "date" | "repeater" | "richtext" | "slug" | "email" | "color";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  hint?: string;
  placeholder?: string;
  localized?: boolean;
  required?: boolean;
  maxLength?: number;
  options?: { value: string; label: string }[];
  relationTo?: string;
  /** select/relation: text of the empty choice */
  emptyLabel?: string;
  /** image preview ratio as shown on the website */
  aspect?: string;
  aspectLabel?: string;
  /** image pixels [width, height]: what to ask for, and below which the site has to stretch it */
  idealPx?: [number, number];
  minPx?: [number, number];
  fields?: FieldDef[]; // repeater rows
  itemLabel?: string; // repeater: "Thông số"
  half?: boolean; // two per row on desktop
};

export type SectionDef = {
  title: string;
  description?: string;
  fields: FieldDef[];
  /** products: shown only for the business with this slug (or when the product already has data here) */
  onlyBusiness?: string;
};

/** Hyperbaric machines: the one business whose products have versions and colours. */
const HPO_BUSINESS = "hpo-machines";

export type CollectionDef = {
  key: string; // URL segment under /admin
  slug: string; // Payload collection slug
  noun: string; // "sản phẩm"
  title: string; // page title
  description: string;
  icon: IconName;
  titleField: string;
  titleLocalized?: boolean;
  imageField?: string;
  drafts?: boolean;
  previewPath?: string; // site path prefix, e.g. "/products-services"
  subtitle?: (doc: Record<string, unknown>) => string;
  filter?: { field: string; label: string; options: { value: string; label: string }[] };
  defaultSort?: string;
  sections: SectionDef[];
};

export type IconName =
  | "home" | "inbox" | "box" | "layers" | "wrench" | "news" | "briefcase" | "handshake" | "users" | "flag" | "settings" | "trash" | "image" | "user" | "globe" | "shield" | "star";

const seoSection: SectionDef = {
  title: "SEO & chia sẻ (không bắt buộc)",
  description: "Tiêu đề và mô tả khi trang xuất hiện trên Google, Facebook, Zalo. Để trống sẽ tự dùng tên và mô tả ngắn.",
  fields: [
    { name: "meta.title", label: "Tiêu đề trên Google", type: "text", localized: true, maxLength: 60, placeholder: "Ví dụ: Máy oxy cao áp HPO · NOSCOVA GROUP" },
    { name: "meta.description", label: "Mô tả trên Google", type: "textarea", localized: true, maxLength: 160 },
    { name: "meta.image", label: "Ảnh khi chia sẻ Facebook/Zalo", type: "image", localized: true, aspect: "aspect-[1200/630]", aspectLabel: "Tỉ lệ 1.91:1", idealPx: [1200, 630], minPx: [1200, 630], hint: "Để trống sẽ dùng ảnh đại diện." },
  ],
};

const orderField: FieldDef = { name: "order", label: "Thứ tự hiển thị", type: "number", hint: "Số nhỏ hiện trước.", half: true };

export const COLLECTIONS: CollectionDef[] = [
  {
    key: "san-pham",
    slug: "products",
    noun: "sản phẩm",
    title: "Sản phẩm",
    description: "Sản phẩm hiển thị ở trang Sản phẩm & Dịch vụ. Lưu nháp để soạn tiếp, bấm “Đăng lên website” khi đã sẵn sàng.",
    icon: "box",
    titleField: "name",
    imageField: "image",
    drafts: true,
    previewPath: "/products-services",
    defaultSort: "order",
    sections: [
      {
        title: "Thông tin cơ bản",
        fields: [
          { name: "name", label: "Tên sản phẩm", type: "text", required: true, placeholder: "Ví dụ: HPO Chamber", hint: "Tên giữ nguyên ở cả hai ngôn ngữ." },
          { name: "business", label: "Thuộc lĩnh vực", type: "relation", relationTo: "businesses", required: true, half: true },
          { name: "category", label: "Nhãn danh mục", type: "text", localized: true, required: true, placeholder: "Ví dụ: Buồng dạng ngồi", half: true },
          { name: "short", label: "Mô tả ngắn", type: "textarea", localized: true, required: true, maxLength: 160, hint: "1–2 câu, hiện trên thẻ sản phẩm." },
          { name: "description", label: "Mô tả chi tiết", type: "textarea", localized: true, required: true, hint: "Hiện ở trang chi tiết sản phẩm." },
        ],
      },
      {
        title: "Ảnh",
        description: "Ảnh đại diện hiện trên thẻ sản phẩm và là ảnh đầu tiên của khung trượt. Thư viện ảnh là các ảnh tiếp theo khách vuốt để xem.",
        fields: [
          { name: "image", label: "Ảnh đại diện (ảnh 1)", type: "image", required: true, aspect: "aspect-square", aspectLabel: "Tỉ lệ 1:1 (vuông)", idealPx: [2000, 2000], minPx: [1000, 1000] },
          { name: "gallery", label: "Thư viện ảnh (ảnh 2, 3, …)", type: "gallery", hint: "Ảnh góc khác, chi tiết, ảnh lắp đặt thực tế. Dùng ← → để đổi thứ tự." },
        ],
      },
      {
        title: "Phiên bản (không bắt buộc)",
        onlyBusiness: HPO_BUSINESS,
        description: "Khách bấm vào phiên bản nào thì ảnh chuyển sang phiên bản đó. Để trống thì phần này không hiện trên website.",
        fields: [{
          name: "variants", label: "Phiên bản", type: "repeater", itemLabel: "phiên bản",
          fields: [
            { name: "name", label: "Tên phiên bản", type: "text", localized: true, required: true, maxLength: 60, placeholder: "Loại 2 người" },
            { name: "image", label: "Ảnh phiên bản này", type: "image", aspect: "aspect-square", aspectLabel: "Tỉ lệ 1:1 (vuông)", idealPx: [2000, 2000], minPx: [1000, 1000], hint: "Không có ảnh thì khách vẫn chọn được phiên bản, ảnh giữ nguyên." },
          ],
        }],
      },
      {
        title: "Màu sắc (không bắt buộc)",
        onlyBusiness: HPO_BUSINESS,
        description: "Khách bấm vào màu thì ảnh chuyển sang máy màu đó. Để trống thì phần này không hiện trên website.",
        fields: [{
          name: "colors", label: "Màu sắc", type: "repeater", itemLabel: "màu",
          fields: [
            { name: "name", label: "Tên màu", type: "text", localized: true, required: true, maxLength: 40, placeholder: "Trắng ngọc", half: true },
            { name: "hex", label: "Màu hiển thị", type: "color", required: true, half: true, hint: "Bấm ô màu để chọn, hoặc nhập mã như #F2EFE9." },
            { name: "image", label: "Ảnh máy màu này", type: "image", aspect: "aspect-square", aspectLabel: "Tỉ lệ 1:1 (vuông)", idealPx: [2000, 2000], minPx: [1000, 1000], hint: "Không có ảnh thì khách vẫn chọn được màu, ảnh giữ nguyên." },
          ],
        }],
      },
      {
        title: "Thông số kỹ thuật",
        description: "Hiện dạng bảng ở trang chi tiết. Ví dụ: Xuất xứ — Châu Âu.",
        fields: [{
          name: "specs", label: "Thông số", type: "repeater", itemLabel: "thông số",
          fields: [
            { name: "label", label: "Tên thông số", type: "text", localized: true, required: true, placeholder: "Xuất xứ", half: true },
            { name: "value", label: "Giá trị", type: "text", localized: true, required: true, placeholder: "Châu Âu", half: true },
          ],
        }],
      },
      {
        title: "Hiển thị",
        fields: [
          { name: "featured", label: "Sản phẩm nổi bật", type: "toggle", hint: "Bật để đứng trước trong dải sản phẩm ở trang chủ." },
          orderField,
          { name: "slug", label: "Đường dẫn", type: "slug", hint: "Để trống sẽ tự tạo từ tên. Đổi đường dẫn sẽ làm hỏng link cũ đã chia sẻ." },
        ],
      },
      seoSection,
    ],
  },
  {
    key: "tin-tuc",
    slug: "posts",
    noun: "bài viết",
    title: "Tin tức",
    description: "Tin tức, sự kiện, thông cáo. Bài “Nổi bật” mới nhất hiện đầu trang Tin tức.",
    icon: "news",
    titleField: "title",
    titleLocalized: true,
    imageField: "image",
    drafts: true,
    previewPath: "/news",
    defaultSort: "-publishedAt",
    filter: {
      field: "category", label: "Chuyên mục",
      options: [
        { value: "company", label: "Công ty" }, { value: "products", label: "Sản phẩm" },
        { value: "events", label: "Sự kiện" }, { value: "partnerships", label: "Hợp tác" },
      ],
    },
    sections: [
      {
        title: "Thông tin bài viết",
        fields: [
          { name: "title", label: "Tiêu đề", type: "text", localized: true, required: true, maxLength: 120, placeholder: "Ví dụ: Ra mắt máy oxy cao áp HPO" },
          { name: "excerpt", label: "Tóm tắt", type: "textarea", localized: true, required: true, maxLength: 220, hint: "1–2 câu, hiện trên thẻ tin và đầu bài." },
          {
            name: "category", label: "Chuyên mục", type: "select", required: true, half: true,
            options: [
              { value: "company", label: "Công ty" }, { value: "products", label: "Sản phẩm" },
              { value: "events", label: "Sự kiện" }, { value: "partnerships", label: "Hợp tác" },
            ],
          },
          { name: "publishedAt", label: "Ngày đăng", type: "date", required: true, half: true },
        ],
      },
      { title: "Ảnh bìa", fields: [{ name: "image", label: "Ảnh bìa", type: "image", required: true, aspect: "aspect-[16/10]", aspectLabel: "Tỉ lệ 16:10 (ngang)", idealPx: [2000, 1250], minPx: [1200, 750] }] },
      { title: "Nội dung", description: "Soạn như Word: chọn chữ rồi bấm nút trên thanh công cụ.", fields: [{ name: "content", label: "Nội dung bài", type: "richtext", localized: true }] },
      {
        title: "Hiển thị",
        fields: [
          { name: "featured", label: "Bài nổi bật", type: "toggle", hint: "Bài nổi bật mới nhất hiện lớn ở đầu trang Tin tức." },
          { name: "slug", label: "Đường dẫn", type: "slug", hint: "Để trống sẽ tự tạo từ tiêu đề." },
        ],
      },
      seoSection,
    ],
  },
  {
    key: "linh-vuc",
    slug: "businesses",
    noun: "lĩnh vực",
    title: "Lĩnh vực kinh doanh",
    description: "Các lĩnh vực hiển thị ở trang chủ và trang Lĩnh vực kinh doanh.",
    icon: "layers",
    titleField: "title",
    titleLocalized: true,
    imageField: "image",
    previewPath: "/our-businesses",
    defaultSort: "order",
    sections: [
      {
        title: "Thông tin cơ bản",
        fields: [
          { name: "title", label: "Tên lĩnh vực", type: "text", localized: true, required: true },
          { name: "index", label: "Số thứ tự hiển thị", type: "text", required: true, placeholder: "01", half: true, hint: "Số lớn hiện cạnh tên, ví dụ 01." },
          { ...orderField },
          { name: "short", label: "Mô tả ngắn", type: "textarea", localized: true, required: true, maxLength: 160, hint: "Hiện trên ô lĩnh vực ở trang chủ." },
          { name: "description", label: "Mô tả chi tiết", type: "textarea", localized: true, required: true },
        ],
      },
      { title: "Ảnh", fields: [{ name: "image", label: "Ảnh lĩnh vực", type: "image", required: true, aspect: "aspect-[5/4]", aspectLabel: "Tỉ lệ 5:4", idealPx: [2000, 1600], minPx: [1250, 1000] }] },
      {
        title: "Năng lực",
        description: "3 dòng ngắn hiển thị dạng gạch đầu dòng.",
        fields: [{ name: "capabilities", label: "Năng lực", type: "repeater", itemLabel: "năng lực", fields: [{ name: "text", label: "Nội dung", type: "text", localized: true, required: true }] }],
      },
      {
        title: "Lưu ý (không bắt buộc)",
        description: "Dòng lưu ý hiện ở trang lĩnh vực và trang chi tiết các sản phẩm thuộc lĩnh vực này — ví dụ lưu ý sử dụng, pháp lý.",
        fields: [{ name: "notice", label: "Nội dung lưu ý", type: "textarea", localized: true, maxLength: 400, hint: "Để trống nếu không cần." }],
      },
      { title: "Đường dẫn", fields: [{ name: "slug", label: "Đường dẫn", type: "slug", hint: "Để trống sẽ tự tạo từ tên." }] },
      seoSection,
    ],
  },
  {
    key: "dich-vu",
    slug: "services",
    noun: "dịch vụ",
    title: "Dịch vụ",
    description: "Các dịch vụ trong mục “Hơn cả một sản phẩm”.",
    icon: "wrench",
    titleField: "title",
    titleLocalized: true,
    defaultSort: "order",
    sections: [{
      title: "Thông tin dịch vụ",
      fields: [
        { name: "title", label: "Tên dịch vụ", type: "text", localized: true, required: true },
        { name: "text", label: "Mô tả", type: "textarea", localized: true, required: true, maxLength: 160 },
        {
          name: "icon", label: "Biểu tượng", type: "select", required: true, half: true,
          options: [{ value: "consult", label: "Tư vấn" }, { value: "train", label: "Đào tạo" }, { value: "shield", label: "Bảo hành" }, { value: "truck", label: "Phân phối" }],
        },
        orderField,
      ],
    }],
  },
  {
    key: "du-an",
    slug: "projects",
    noun: "dự án",
    title: "Dự án",
    description: "Dự án tiêu biểu ở trang Dự án & Đối tác và trang chủ.",
    icon: "briefcase",
    titleField: "title",
    titleLocalized: true,
    imageField: "image",
    defaultSort: "order",
    sections: [
      {
        title: "Thông tin dự án",
        fields: [
          { name: "title", label: "Tên dự án", type: "text", localized: true, required: true },
          { name: "category", label: "Loại dự án", type: "text", localized: true, required: true, placeholder: "Bệnh viện", half: true },
          { name: "year", label: "Năm", type: "text", required: true, placeholder: "2026", half: true },
          { name: "excerpt", label: "Tóm tắt", type: "textarea", localized: true, maxLength: 160, hint: "Hiện dưới tên dự án. Để trống thì không hiện." },
          orderField,
        ],
      },
      { title: "Ảnh", fields: [{ name: "image", label: "Ảnh dự án", type: "image", required: true, aspect: "aspect-[4/3]", aspectLabel: "Tỉ lệ 4:3", idealPx: [2000, 1500], minPx: [1200, 900], hint: "Có chỗ trên web cắt thành khung dọc, nên để vật chính ở giữa ảnh." }] },
    ],
  },
  {
    key: "nhan-xet",
    slug: "reviews",
    noun: "nhận xét",
    title: "Nhận xét khách hàng",
    description: "Hiện ở dải thẻ trượt ngang gần cuối trang chủ. Chưa có nhận xét nào được đăng thì phần này tự ẩn.",
    icon: "star",
    titleField: "name",
    imageField: "photo",
    drafts: true,
    defaultSort: "order",
    sections: [
      {
        title: "Nhận xét",
        description: "Chỉ đăng nhận xét thật, và người được nêu tên đã đồng ý.",
        fields: [
          { name: "quote", label: "Nội dung nhận xét", type: "textarea", localized: true, required: true, maxLength: 800, hint: "Nên 2–4 câu. Dài hơn 6 dòng thì web hiện nút “Xem thêm”." },
          { name: "product", label: "Nhận xét về", type: "relation", relationTo: "products", emptyLabel: "Không gắn sản phẩm", half: true, hint: "Chọn sản phẩm thì tên sản phẩm hiện trên thẻ, bấm vào mở trang sản phẩm. Không chọn thì thẻ không hiện ô này." },
          { name: "rating", label: "Số sao", type: "select", emptyLabel: "Không hiện sao", half: true, options: ["5", "4", "3", "2", "1"].map((n) => ({ value: n, label: `${n} sao` })) },
        ],
      },
      {
        title: "Người nhận xét",
        fields: [
          { name: "name", label: "Tên khách hàng", type: "text", required: true, maxLength: 60, placeholder: "Ví dụ: Nguyễn Văn A", half: true, hint: "Tên giữ nguyên ở cả hai ngôn ngữ." },
          { name: "role", label: "Chức vụ hoặc công ty", type: "text", localized: true, maxLength: 80, placeholder: "Ví dụ: Chủ spa tại TP. HCM", half: true },
          { name: "photo", label: "Ảnh đại diện", type: "image", aspect: "aspect-square", aspectLabel: "Tỉ lệ 1:1 (vuông)", idealPx: [400, 400], minPx: [150, 150], hint: "Không có ảnh thì web hiện chữ cái đầu của tên." },
        ],
      },
      { title: "Hiển thị", fields: [orderField] },
    ],
  },
  {
    key: "doi-tac",
    slug: "partners",
    noun: "đối tác",
    title: "Đối tác",
    description: "Tên và logo đối tác hiển thị ở dải đối tác.",
    icon: "handshake",
    titleField: "name",
    imageField: "logo",
    defaultSort: "order",
    sections: [{
      title: "Thông tin đối tác",
      fields: [
        { name: "name", label: "Tên đối tác", type: "text", required: true },
        { name: "website", label: "Website", type: "text", placeholder: "https://…", half: true, hint: "Có link thì khách bấm vào tên hoặc logo sẽ mở trang này." },
        orderField,
        { name: "logo", label: "Logo", type: "image", aspect: "aspect-[3/1]", aspectLabel: "Logo ngang, nền trong suốt (PNG/SVG)", hint: "Có logo thì web hiện logo thay cho tên. Nền web tối, nên dùng logo màu sáng." },
      ],
    }],
  },
  {
    key: "lanh-dao",
    slug: "leadership",
    noun: "thành viên",
    title: "Ban lãnh đạo",
    description: "Ảnh, họ tên, chức vụ hiển thị ở trang Về chúng tôi.",
    icon: "users",
    titleField: "name",
    imageField: "photo",
    defaultSort: "order",
    sections: [{
      title: "Thông tin",
      fields: [
        { name: "name", label: "Họ tên", type: "text", required: true },
        { name: "role", label: "Chức vụ", type: "text", localized: true, required: true, half: true },
        orderField,
        { name: "photo", label: "Ảnh chân dung", type: "image", required: true, aspect: "aspect-[3/4]", aspectLabel: "Tỉ lệ 3:4 (dọc)", idealPx: [1200, 1600], minPx: [750, 1000] },
      ],
    }],
  },
  {
    key: "cot-moc",
    slug: "milestones",
    noun: "cột mốc",
    title: "Cột mốc",
    description: "Dòng thời gian ở trang Về chúng tôi.",
    icon: "flag",
    titleField: "year",
    defaultSort: "order",
    sections: [{
      title: "Thông tin",
      fields: [
        { name: "year", label: "Năm", type: "text", required: true, placeholder: "2026", half: true },
        orderField,
        { name: "text", label: "Mô tả", type: "text", localized: true, required: true },
      ],
    }],
  },
];

export type GlobalDef = {
  slug: string; title: string; description: string; sections: SectionDef[];
  /** editors may change it too (default: only the "admin" role) */
  staff?: boolean;
  /** page on the website, for the "Xem trên web" button */
  previewPath?: string;
};

export const SETTINGS: GlobalDef = {
  slug: "site-settings",
  title: "Cài đặt website",
  description: "Banner trang chủ, số liệu, thông tin liên hệ công ty và mạng xã hội.",
  sections: [
    {
      title: "Thông tin công ty",
      description: "Hiện ở trang Liên hệ. Email còn hiện ở chân trang.",
      fields: [
        { name: "email", label: "Email", type: "email", required: true, half: true },
        { name: "hotline", label: "Hotline", type: "text", required: true, half: true },
        { name: "address", label: "Địa chỉ", type: "text", localized: true, required: true },
        { name: "hours", label: "Giờ làm việc", type: "textarea", localized: true, hint: "Mỗi dòng một khung giờ." },
      ],
    },
    {
      title: "Banner trang chủ",
      description: "Các slide chạy ở đầu trang chủ. Dùng nút ↑ ↓ để đổi thứ tự.",
      fields: [{
        name: "heroSlides", label: "Slide", type: "repeater", itemLabel: "slide",
        fields: [
          { name: "image", label: "Ảnh nền", type: "image", required: true, aspect: "aspect-[16/9]", aspectLabel: "Tỉ lệ 16:9", idealPx: [2560, 1440], minPx: [1920, 1080] },
          { name: "eyebrow", label: "Dòng nhỏ phía trên", type: "text", localized: true, half: true },
          { name: "title", label: "Tiêu đề", type: "text", localized: true, required: true, half: true },
          { name: "text", label: "Mô tả", type: "textarea", localized: true },
          { name: "hasLogo", label: "Ảnh có sẵn logo Noscova", type: "toggle", hint: "Chỉ bật cho ảnh tường logo: tiêu đề hiện chữ nhỏ ở giữa để không che logo, ẩn dòng nhỏ và mô tả. Ảnh khác thì tắt để tiêu đề hiện chữ lớn." },
        ],
      }],
    },
    {
      title: "Số liệu nổi bật",
      description: "Các con số chạy ở trang chủ.",
      fields: [{
        name: "stats", label: "Số liệu", type: "repeater", itemLabel: "số liệu",
        fields: [
          { name: "value", label: "Giá trị", type: "number", required: true, half: true },
          { name: "suffix", label: "Hậu tố", type: "text", placeholder: "+ hoặc K+", half: true },
          { name: "label", label: "Nhãn", type: "text", localized: true, required: true },
        ],
      }],
    },
    {
      title: "Mạng xã hội",
      fields: [{
        name: "social", label: "Liên kết", type: "repeater", itemLabel: "liên kết",
        fields: [
          { name: "label", label: "Ký hiệu", type: "text", required: true, placeholder: "FB", half: true },
          { name: "name", label: "Tên", type: "text", required: true, placeholder: "Facebook", half: true },
          { name: "href", label: "Đường dẫn", type: "text", required: true, placeholder: "https://facebook.com/…" },
        ],
      }],
    },
    {
      title: "Tích hợp",
      description: "Email nhận thông báo liên hệ và mã đo lường Google.",
      fields: [
        { name: "contactRecipients", label: "Email nhận liên hệ", type: "text", hint: "Nhiều email cách nhau bằng dấu phẩy." },
        { name: "ga4Id", label: "Mã Google Analytics (GA4)", type: "text", placeholder: "G-XXXXXXX", half: true },
        { name: "gtmId", label: "Mã Google Tag Manager", type: "text", placeholder: "GTM-XXXXXX", half: true },
      ],
    },
  ],
};

const eyebrow = (group: string): FieldDef => ({ name: `${group}.eyebrow`, label: "Dòng nhỏ phía trên", type: "text", localized: true, maxLength: 60 });
const heading = (group: string, hint?: string): FieldDef => ({ name: `${group}.title`, label: "Tiêu đề", type: "textarea", localized: true, required: true, maxLength: 120, hint });
const TWO_LINES = "Xuống dòng (Enter) để tách tiêu đề thành 2 dòng.";

export const ABOUT: GlobalDef = {
  slug: "about",
  title: "Trang Về chúng tôi",
  description: "Toàn bộ chữ và ảnh của trang Về chúng tôi, xếp theo đúng thứ tự trên website.",
  staff: true,
  previewPath: "/about-us",
  sections: [
    {
      title: "1. Đầu trang",
      description: "Phần khách thấy đầu tiên khi mở trang.",
      fields: [
        eyebrow("hero"),
        heading("hero", TWO_LINES),
        { name: "hero.text", label: "Đoạn giới thiệu", type: "textarea", localized: true, maxLength: 300 },
        { name: "hero.image", label: "Ảnh ngang dưới tiêu đề", type: "image", aspect: "aspect-[21/9]", aspectLabel: "Tỉ lệ 21:9 (ngang, dài)", idealPx: [2400, 1030], minPx: [1400, 600], hint: "Bỏ ảnh đã tải lên thì website dùng ảnh mặc định." },
      ],
    },
    {
      title: "2. Câu chuyện",
      description: "Ảnh bên trái, chữ và số liệu bên phải.",
      fields: [
        eyebrow("story"),
        heading("story"),
        { name: "story.text", label: "Nội dung câu chuyện", type: "textarea", localized: true, maxLength: 900 },
        { name: "story.image", label: "Ảnh dọc", type: "image", aspect: "aspect-[4/5]", aspectLabel: "Tỉ lệ 4:5 (dọc)", idealPx: [1600, 2000], minPx: [900, 1125], hint: "Bỏ ảnh đã tải lên thì website dùng ảnh mặc định." },
        {
          name: "story.stats", label: "Số liệu", type: "repeater", itemLabel: "số liệu",
          fields: [
            { name: "value", label: "Giá trị", type: "number", required: true, half: true },
            { name: "suffix", label: "Hậu tố", type: "text", placeholder: "+ hoặc K+", half: true },
            { name: "label", label: "Nhãn", type: "text", localized: true, required: true },
          ],
        },
      ],
    },
    {
      title: "3. Tầm nhìn · Sứ mệnh · Giá trị",
      description: "Tiêu đề và các thẻ bên dưới. Đẹp nhất khi có 3 thẻ.",
      fields: [
        eyebrow("vision"),
        heading("vision"),
        {
          name: "values", label: "Thẻ", type: "repeater", itemLabel: "thẻ",
          fields: [
            { name: "numeral", label: "Số La Mã", type: "text", required: true, placeholder: "I", half: true },
            { name: "title", label: "Tiêu đề", type: "text", localized: true, required: true, half: true },
            { name: "text", label: "Nội dung", type: "textarea", localized: true, required: true },
          ],
        },
      ],
    },
    {
      title: "4. Cột mốc",
      description: "Chỉ sửa tiêu đề ở đây. Thêm hoặc sửa từng năm ở mục “Cột mốc” trong menu.",
      fields: [eyebrow("journey"), heading("journey")],
    },
    {
      title: "5. Ban lãnh đạo",
      description: "Chỉ sửa tiêu đề ở đây. Ảnh, tên và chức vụ sửa ở mục “Ban lãnh đạo” trong menu.",
      fields: [eyebrow("team"), heading("team"), { name: "team.text", label: "Mô tả", type: "textarea", localized: true, maxLength: 300, hint: "Để trống cả hai ngôn ngữ thì không hiện." }],
    },
    {
      title: "6. Lời mời cuối trang",
      description: "Khối lớn cuối trang, nút bấm dẫn tới trang Liên hệ.",
      fields: [
        eyebrow("cta"),
        heading("cta", TWO_LINES),
        { name: "cta.text", label: "Mô tả", type: "textarea", localized: true, maxLength: 300 },
        { name: "cta.button", label: "Chữ trên nút", type: "text", localized: true, required: true, maxLength: 30, half: true },
      ],
    },
  ],
};

export const LEGAL: GlobalDef = {
  slug: "legal",
  title: "Chính sách & điều khoản",
  description: "Nội dung hiện trong cửa sổ “Chính sách bảo mật” và “Điều khoản sử dụng” khi khách bấm ở chân trang hoặc form liên hệ.",
  sections: [
    {
      title: "Chính sách bảo mật",
      description: "Cách website thu thập, sử dụng và bảo vệ thông tin khách gửi qua form liên hệ.",
      fields: [{ name: "privacy", label: "Nội dung chính sách bảo mật", type: "richtext", localized: true, required: true }],
    },
    {
      title: "Điều khoản sử dụng",
      description: "Quy định khi khách truy cập và sử dụng website.",
      fields: [{ name: "terms", label: "Nội dung điều khoản sử dụng", type: "richtext", localized: true, required: true }],
    },
    {
      title: "Hộp đồng ý cookie",
      description: "Hộp nhỏ hiện ở góc dưới khi khách vào website lần đầu. Công cụ đo lường (Google Analytics) chỉ chạy khi khách bấm đồng ý.",
      fields: [{ name: "cookieText", label: "Nội dung hộp cookie", type: "textarea", localized: true, required: true, maxLength: 300, hint: "1–2 câu ngắn. Link “Chính sách bảo mật” tự hiện bên dưới." }],
    },
    {
      title: "Ngày cập nhật",
      fields: [{ name: "updated", label: "Cập nhật lần cuối", type: "date", hint: "Hiện ở đầu cửa sổ. Nhớ đổi ngày khi sửa nội dung.", half: true }],
    },
  ],
};

/** Single-document pages edited with the same form engine. */
export const GLOBALS: Record<string, GlobalDef> = {
  [SETTINGS.slug]: SETTINGS, [ABOUT.slug]: ABOUT, [LEGAL.slug]: LEGAL,
  // several forms, one document: key = the path under /admin
  ...Object.fromEntries(Object.entries(PAGE_FORMS).map(([k, d]) => [`trang/${k}`, d])),
};

export const findCollection = (key: string) => COLLECTIONS.find((c) => c.key === key);
export const findCollectionBySlug = (slug: string) => COLLECTIONS.find((c) => c.slug === slug);

export const INQUIRY_STATUS: Record<string, { label: string; chip: string }> = {
  new: { label: "Mới", chip: "admin-chip-warning" },
  in_progress: { label: "Đang xử lý", chip: "admin-chip-primary" },
  done: { label: "Hoàn tất", chip: "admin-chip-success" },
  spam: { label: "Spam", chip: "admin-chip-neutral" },
};

/** "Hoa Hồng Đỏ" → "hoa hong do" — accent-insensitive search. */
export const normalize = (s: string) =>
  s.toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
