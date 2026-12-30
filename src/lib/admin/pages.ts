import type { FieldDef, GlobalDef, SectionDef } from "./schema";

/* Forms of /admin/trang/*: each edits one part of the "pages" global (field names = paths in src/content/pages.ts). */

const TWO_LINES = "Xuống dòng (Enter) để tách tiêu đề thành 2 dòng.";
const DEFAULT_PHOTO = "Bỏ ảnh đã tải lên thì website dùng ảnh mặc định.";

const eyebrow = (g: string): FieldDef => ({ name: `${g}.eyebrow`, label: "Dòng nhỏ phía trên", type: "text", localized: true, maxLength: 60 });
const title = (g: string, hint?: string): FieldDef => ({ name: `${g}.title`, label: "Tiêu đề", type: "textarea", localized: true, required: true, maxLength: 160, hint });
const text = (g: string, maxLength = 300): FieldDef => ({ name: `${g}.text`, label: "Mô tả", type: "textarea", localized: true, maxLength });
const button = (g: string, name = "button", label = "Chữ trên nút"): FieldDef => ({ name: `${g}.${name}`, label, type: "text", localized: true, required: true, maxLength: 40, half: true });

const hero = (page: string): SectionDef => ({
  title: "Đầu trang", description: "Phần khách thấy đầu tiên khi mở trang.",
  fields: [eyebrow(`${page}.hero`), title(`${page}.hero`, TWO_LINES), text(`${page}.hero`)],
});
const cta = (page: string): SectionDef => ({
  title: "Lời mời cuối trang", description: "Khối lớn cuối trang, nút bấm dẫn tới trang Liên hệ.",
  fields: [eyebrow(`${page}.cta`), title(`${page}.cta`, TWO_LINES), text(`${page}.cta`), button(`${page}.cta`)],
});

const page = (d: Omit<GlobalDef, "slug" | "staff">): GlobalDef => ({ slug: "pages", staff: true, ...d });

export const PAGE_FORMS: Record<string, GlobalDef> = {
  "trang-chu": page({
    title: "Trang chủ",
    description: "Chữ và ảnh của trang chủ, xếp theo đúng thứ tự trên website. Banner đầu trang và các con số sửa ở “Cài đặt website”.",
    previewPath: "",
    sections: [
      { title: "Giới thiệu", description: "Ngay dưới banner, phía trên các con số.", fields: [eyebrow("home.intro"), title("home.intro"), text("home.intro")] },
      { title: "Ba lĩnh vực", description: "Ảnh và tên từng lĩnh vực sửa ở mục “Lĩnh vực kinh doanh”.", fields: [title("home.businesses", TWO_LINES), text("home.businesses")] },
      {
        title: "Câu chuyện", description: "Ảnh bên trái có thẻ nhỏ ghi năm thành lập, chữ bên phải.",
        fields: [
          eyebrow("home.story"), title("home.story"), text("home.story", 500),
          { name: "home.story.image", label: "Ảnh dọc", type: "image", aspect: "aspect-[4/5]", aspectLabel: "Tỉ lệ 4:5 (dọc)", idealPx: [1600, 2000], minPx: [900, 1125], hint: DEFAULT_PHOTO },
          { name: "home.story.year", label: "Năm thành lập", type: "number", required: true, half: true },
          { name: "home.story.yearText", label: "Chữ dưới năm", type: "text", localized: true, maxLength: 120 },
        ],
      },
      { title: "Dải sản phẩm", description: "Danh sách sản phẩm trượt ngang, lấy từ mục “Sản phẩm”.", fields: [title("home.products", TWO_LINES)] },
      {
        title: "Giới thiệu máy HPO", description: "Khối nền sáng. Nút dẫn tới lĩnh vực Máy oxy cao áp, link dẫn tới trang Liên hệ.",
        fields: [
          eyebrow("home.feature"), title("home.feature"), text("home.feature"),
          button("home.feature"), button("home.feature", "link", "Chữ của link bên cạnh"),
          { name: "home.feature.image", label: "Ảnh ngang", type: "image", aspect: "aspect-[2/1]", aspectLabel: "Tỉ lệ 2:1 (ngang)", idealPx: [2600, 1300], minPx: [1500, 750], hint: DEFAULT_PHOTO },
        ],
      },
      { title: "Dịch vụ", description: "Từng dịch vụ sửa ở mục “Dịch vụ”.", fields: [eyebrow("home.services"), title("home.services"), text("home.services")] },
      {
        title: "Tầm nhìn", description: "Ảnh lớn phủ hết chiều ngang, chữ nằm bên trái ảnh. Nút dẫn tới trang Về chúng tôi.",
        fields: [
          eyebrow("home.vision"), title("home.vision", TWO_LINES), text("home.vision"), button("home.vision"),
          { name: "home.vision.image", label: "Ảnh nền", type: "image", aspect: "aspect-[16/9]", aspectLabel: "Tỉ lệ 16:9", idealPx: [2560, 1440], minPx: [1920, 1080], hint: DEFAULT_PHOTO },
        ],
      },
      { title: "Dự án", description: "Hiện 2 dự án đầu tiên trong mục “Dự án”.", fields: [title("home.projects")] },
      { title: "Đối tác", description: "Dòng chữ phía trên dải tên đối tác.", fields: [title("home.partners")] },
      { title: "Tin tức", description: "Hiện 3 bài mới nhất trong mục “Tin tức”.", fields: [eyebrow("home.news"), title("home.news")] },
      { title: "Nhận xét khách hàng", description: "Dải thẻ trượt ngang. Từng nhận xét sửa ở mục “Nhận xét khách hàng”; chưa có nhận xét nào thì cả phần này không hiện.", fields: [eyebrow("home.reviews"), { ...title("home.reviews"), required: false, hint: "Không bắt buộc. Để trống cả hai ngôn ngữ thì không hiện." }] },
      cta("home"),
      { title: "Chân trang", description: "Hiện ở cuối mọi trang, phía trên các cột link. Email và mạng xã hội sửa ở “Cài đặt website”.", fields: [{ name: "footer.tagline", label: "Câu giới thiệu ngắn", type: "textarea", localized: true, maxLength: 200, hint: "Để trống cả hai ngôn ngữ thì không hiện." }] },
    ],
  }),
  "linh-vuc": page({
    title: "Trang Lĩnh vực kinh doanh",
    description: "Tiêu đề và lời mời của trang. Tên, ảnh, mô tả từng lĩnh vực sửa ở mục “Lĩnh vực kinh doanh”.",
    previewPath: "/our-businesses",
    sections: [
      hero("businesses"),
      cta("businesses"),
      {
        title: "Trang chi tiết từng lĩnh vực", description: "Dùng chung cho cả ba lĩnh vực.",
        fields: [
          { ...eyebrow("businesses.detail"), label: "Năng lực: dòng nhỏ" }, { ...title("businesses.detail"), label: "Năng lực: tiêu đề" },
          { ...eyebrow("businesses.detail"), name: "businesses.detail.productsEyebrow", label: "Danh sách sản phẩm: dòng nhỏ" },
          { ...title("businesses.detail"), name: "businesses.detail.productsTitle", label: "Danh sách sản phẩm: tiêu đề" },
        ],
      },
      { ...cta("businesses"), title: "Lời mời cuối trang chi tiết", fields: [eyebrow("businesses.detailCta"), title("businesses.detailCta", TWO_LINES), text("businesses.detailCta"), button("businesses.detailCta")] },
    ],
  }),
  "san-pham": page({
    title: "Trang Sản phẩm & Dịch vụ",
    description: "Tiêu đề và lời mời của trang. Từng sản phẩm, dịch vụ sửa ở mục “Sản phẩm” và “Dịch vụ”.",
    previewPath: "/products-services",
    sections: [hero("products"), { title: "Dịch vụ", description: "Tiêu đề phía trên các ô dịch vụ.", fields: [eyebrow("products.services"), title("products.services")] }, cta("products")],
  }),
  "du-an": page({
    title: "Trang Dự án & Đối tác",
    description: "Tiêu đề và lời mời của trang. Từng dự án, đối tác sửa ở mục “Dự án” và “Đối tác”; lời chứng thực sửa ở “Cài đặt website”.",
    previewPath: "/projects-partners",
    sections: [hero("projects"), { title: "Đối tác", description: "Tiêu đề phía trên danh sách đối tác.", fields: [eyebrow("projects.partners"), title("projects.partners"), { ...text("projects.partners"), hint: "Để trống cả hai ngôn ngữ thì không hiện." }] }, cta("projects")],
  }),
  "tin-tuc": page({
    title: "Trang Tin tức",
    description: "Tiêu đề và lời mời của trang. Từng bài viết sửa ở mục “Tin tức”.",
    previewPath: "/news",
    sections: [hero("news"), { title: "Lời mời cuối trang", description: "Nút bấm dẫn tới trang Liên hệ.", fields: [eyebrow("news.cta"), title("news.cta"), button("news.cta")] }],
  }),
  "lien-he": page({
    title: "Trang Liên hệ",
    description: "Tiêu đề và khung bản đồ. Địa chỉ, hotline, email, giờ làm việc sửa ở “Cài đặt website”.",
    previewPath: "/contact",
    sections: [
      hero("contact"),
      {
        title: "Bản đồ", description: "Ảnh bản đồ cuối trang với thẻ tên công ty ở giữa.",
        fields: [
          { ...title("contact.map"), label: "Chữ trên thẻ", maxLength: 80 },
          { name: "contact.map.url", label: "Link Google Maps", type: "text", placeholder: "https://maps.app.goo.gl/…", hint: "Mở Google Maps, tìm công ty, bấm Chia sẻ rồi sao chép link. Có link thì thẻ hiện nút “Xem trên Google Maps”." },
          { name: "contact.map.image", label: "Ảnh bản đồ", type: "image", aspect: "aspect-[21/8]", aspectLabel: "Tỉ lệ 21:8 (ngang, dài)", idealPx: [2600, 990], minPx: [1400, 535], hint: DEFAULT_PHOTO },
        ],
      },
    ],
  }),
};
