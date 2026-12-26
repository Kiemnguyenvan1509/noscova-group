import type { L } from "./types";

const t = (vi: string, en: string): L => ({ vi, en });

/**
 * Text and photos of the main pages (all except "About us"), as shown until they are edited in /admin/trang/*.
 * The shape of this object also defines the "pages" global: a text is { vi, en }, `image` is a photo.
 */
export const pageDefaults = {
  home: {
    intro: {
      eyebrow: t("Về Noscova Group", "About Noscova Group"),
      title: t("Tập đoàn đa ngành — công nghệ sức khoẻ, vật liệu công nghiệp và làm đẹp, theo chuẩn quốc tế.", "A diversified group in health technology, industrial materials and beauty — to international standards."),
      text: t("Từ máy oxy cao áp HPO, vật liệu thép đến peptide và skin booster, Noscova quy tụ sản phẩm tin cậy, chuyên môn và mạng lưới đối tác quốc tế dưới một thương hiệu.", "From HPO hyperbaric oxygen machines and steel materials to peptides and skin boosters, Noscova brings together trusted products, expertise and international partnerships under one name."),
    },
    businesses: {
      title: t("Ba lĩnh vực.\nMột chuẩn mực xuất sắc.", "Three businesses.\nOne standard of excellence."),
      text: t("Mỗi lĩnh vực của Noscova được xây dựng trên chất lượng được kiểm chứng, chuyên môn và hợp tác lâu dài.", "Each Noscova business is built on proven quality, expertise and long-term partnerships."),
    },
    story: {
      eyebrow: t("Câu chuyện của chúng tôi", "Our story"),
      title: t("Xây dựng trên niềm tin. Dẫn lối bằng tầm nhìn.", "Built on trust. Driven by vision."),
      text: t("Noscova ra đời từ niềm tin rằng khách hàng Việt Nam xứng đáng được tiếp cận sản phẩm đạt chuẩn quốc tế — từ công nghệ chăm sóc sức khoẻ, vật liệu công nghiệp đến giải pháp làm đẹp.", "Noscova was founded on a simple belief: that customers in Vietnam deserve products that meet international standards — from health technology and industrial materials to beauty solutions."),
      image: "/images/lobby-atrium.webp",
      year: 2024,
      yearText: t("Thành lập tại TP. Hồ Chí Minh, hướng ra thị trường quốc tế.", "Founded in Ho Chi Minh City, built for the international market."),
    },
    products: { title: t("Sản phẩm chọn lọc\ncho từng lĩnh vực.", "Products selected\nfor every business.") },
    feature: {
      eyebrow: t("Máy oxy cao áp HPO", "HPO Machines"),
      title: t("Thiết kế cho không gian sống.", "Designed for living spaces."),
      text: t("Công nghệ Oxy Cao áp trong một thiết kế tinh tế — điều khiển cảm ứng, nhiều mức áp suất, hài hoà từ phòng làm việc đến sân thượng.", "Hyperbaric Oxygen Technology in a refined form — touch control, adjustable pressure levels, at home in a study or on a terrace."),
      button: t("Khám phá máy HPO", "Explore HPO machines"),
      link: t("Đặt lịch tư vấn", "Request a consultation"),
      image: "/images/hpo-skyline.webp",
    },
    services: {
      eyebrow: t("Dịch vụ", "Services"),
      title: t("Hơn cả một sản phẩm.", "Beyond the product."),
      text: t("Đồng hành cùng khách hàng từ tư vấn, lắp đặt đến bảo hành và cung ứng — ở cả ba lĩnh vực.", "We support customers from consultation and installation to warranty and supply — across all three businesses."),
    },
    vision: {
      eyebrow: t("Tầm nhìn quốc tế", "Global vision"),
      title: t("Tầm nhìn\nvượt biên giới.", "A vision\nbeyond borders."),
      text: t("Từ TP. Hồ Chí Minh, Noscova kết nối các nhà sản xuất hàng đầu với gia đình, doanh nghiệp, nhà máy và thương hiệu làm đẹp khắp Đông Nam Á.", "Headquartered in Ho Chi Minh City, Noscova connects world-class manufacturers with homes, businesses, factories and beauty brands across Southeast Asia."),
      button: t("Tầm nhìn & sứ mệnh", "Vision & mission"),
      image: "/images/atrium.webp",
    },
    projects: { title: t("Dự án tiêu biểu", "Selected work") },
    partners: { title: t("Đối tác tin cậy trên toàn cầu", "Trusted by partners worldwide") },
    news: {
      eyebrow: t("Tin tức & Hoạt động", "News & activities"),
      title: t("Tin mới từ Noscova", "Latest from Noscova"),
    },
    cta: {
      eyebrow: t("Hợp tác cùng chúng tôi", "Partner with us"),
      title: t("Cùng kiến tạo\nnhững điều tiếp theo.", "Let’s build what’s next,\ntogether."),
      text: t("Dù bạn cần máy HPO, vật liệu thép hay sản phẩm làm đẹp, đội ngũ của chúng tôi luôn sẵn sàng đồng hành.", "Whether you need HPO machines, steel materials or beauty products, our team is ready to support your growth."),
      button: t("Liên hệ đội ngũ", "Contact our team"),
    },
  },
  businesses: {
    hero: {
      eyebrow: t("Lĩnh vực kinh doanh", "Our businesses"),
      title: t("Ba lĩnh vực.\nMột tầm nhìn.", "Three businesses.\nOne vision."),
      text: t("Công nghệ sức khoẻ, vật liệu công nghiệp và làm đẹp — thống nhất bởi chất lượng được kiểm chứng và chuẩn mực dịch vụ không thoả hiệp.", "Health technology, industrial materials and beauty — united by proven quality and an uncompromising standard of service."),
    },
    cta: {
      eyebrow: t("Hợp tác", "Work with us"),
      title: t("Tìm kiếm đối tác tin cậy?", "Looking for a trusted partner?"),
      text: t("Trao đổi với đội ngũ kinh doanh về máy HPO, cung ứng vật liệu thép hoặc sản phẩm làm đẹp.", "Talk to our business team about HPO machines, steel supply or beauty products."),
      button: t("Liên hệ", "Contact our team"),
    },
    detail: {
      eyebrow: t("Năng lực", "Capabilities"),
      title: t("Chúng tôi mang đến", "What we deliver"),
      productsEyebrow: t("Sản phẩm tiêu biểu", "Featured products"),
      productsTitle: t("Danh mục trong lĩnh vực", "In this business"),
    },
    detailCta: {
      eyebrow: t("Tư vấn", "Enquire"),
      title: t("Trao đổi cùng chuyên gia.", "Talk to a specialist."),
      text: t("Đội ngũ của chúng tôi sẽ giúp bạn tìm giải pháp phù hợp.", "Our team will help you find the right solution."),
      button: t("Yêu cầu báo giá", "Request a quote"),
    },
  },
  products: {
    hero: {
      eyebrow: t("Sản phẩm & Dịch vụ", "Products & Services"),
      title: t("Sản phẩm chọn lọc\ncho từng lĩnh vực.", "Products selected\nfor every business."),
      text: t("Khám phá máy oxy cao áp HPO, vật liệu thép & kim loại và sản phẩm peptide, skin booster — lọc theo lĩnh vực, gửi yêu cầu báo giá ngay trên từng sản phẩm.", "Explore HPO machines, steel materials, and peptide and skin booster products — filter by business and request a quote from any product."),
    },
    services: {
      eyebrow: t("Dịch vụ", "Services"),
      title: t("Hơn cả một sản phẩm.", "Beyond the product."),
    },
    cta: {
      eyebrow: t("Cần tư vấn?", "Need advice?"),
      title: t("Cần báo giá hoặc tư vấn?", "Need a quote or advice?"),
      text: t("Gửi nhu cầu của bạn — quy cách vật liệu, số lượng hay không gian lắp đặt — đội ngũ sẽ phản hồi sớm.", "Tell us what you need — material specifications, quantities or installation space — and our team will get back to you shortly."),
      button: t("Yêu cầu báo giá", "Request a quote"),
    },
  },
  projects: {
    hero: {
      eyebrow: t("Dự án & Đối tác", "Projects & Partners"),
      title: t("Hợp tác kiến tạo\ndiện mạo ngành.", "Partnerships that\nshape the industry."),
      text: t("Từ không gian HPO cho tư gia đến cung ứng vật liệu cho dự án công nghiệp — một số dự án tiêu biểu cùng khách hàng và đối tác.", "From HPO suites in private homes to material supply for industrial projects — a selection of the work we do with customers and partners."),
    },
    partners: {
      eyebrow: t("Đối tác", "Our partners"),
      title: t("Được tin chọn bởi các thương hiệu hàng đầu", "Trusted by leading brands"),
      text: t("Tên đối tác minh hoạ — sẽ thay bằng logo chính thức.", "Illustrative partner names — to be replaced with official logos."),
    },
    cta: {
      eyebrow: t("Trở thành đối tác", "Become a partner"),
      title: t("Cùng tạo nên tác động.", "Let’s create impact together."),
      text: t("Chúng tôi chào đón nhà sản xuất, doanh nghiệp và nhà phân phối cùng chung cam kết về chất lượng.", "We welcome manufacturers, businesses and distributors who share our commitment to quality."),
      button: t("Trở thành đối tác", "Become a partner"),
    },
  },
  news: {
    hero: {
      eyebrow: t("Tin tức & Hoạt động", "News & activities"),
      title: t("Câu chuyện từ Noscova.", "Stories from Noscova."),
      text: t("Tin công ty, ra mắt sản phẩm, sự kiện và góc nhìn từ các lĩnh vực của chúng tôi.", "Company news, product launches, events and insights from across our businesses."),
    },
    cta: {
      eyebrow: t("Cập nhật", "Stay informed"),
      title: t("Đăng ký nhận tin từ Noscova.", "Subscribe to Noscova insights."),
      button: t("Liên hệ để đăng ký", "Get in touch"),
    },
  },
  contact: {
    hero: {
      eyebrow: t("Liên hệ", "Contact"),
      title: t("Hãy bắt đầu\ncuộc trò chuyện.", "Let’s start\na conversation."),
      text: t("Hợp tác, tư vấn sản phẩm hay truyền thông — đội ngũ của chúng tôi sẽ phản hồi trong vòng một ngày làm việc.", "Partnerships, product enquiries or media — our team will respond within one business day."),
    },
    map: {
      title: t("Noscova Group · Ho Chi Minh City", "Noscova Group · Ho Chi Minh City"),
      image: "/images/map-hcmc.webp",
      url: "",
    },
  },
  footer: {
    tagline: t("Tập đoàn đa ngành: máy oxy cao áp HPO, vật liệu thép & kim loại, peptide & skin booster.", "A diversified group in HPO machines, steel materials, and peptides & skin boosters."),
  },
};

export type PagesContent = typeof pageDefaults;

type Node = Record<string, unknown>;
export const isText = (v: unknown): v is L => !!v && typeof v === "object" && "vi" in v && "en" in v;

/**
 * Lays the saved values over the defaults. A value that was never saved (null) keeps its default;
 * a text that was emptied on purpose ("") stays empty.
 */
export function overlay(defaults: Node, saved: unknown, image: (saved: unknown, fallback: string) => unknown): Node {
  const s = (saved && typeof saved === "object" ? saved : {}) as Node;
  return Object.fromEntries(Object.entries(defaults).map(([key, def]) => {
    const v = s[key];
    if (key === "image") return [key, image(v, String(def))];
    if (isText(def)) {
      const x = (v && typeof v === "object" ? v : {}) as { vi?: string | null; en?: string | null };
      return [key, x.vi == null && x.en == null ? def : { vi: x.vi || x.en || "", en: x.en || x.vi || "" }];
    }
    if (def && typeof def === "object") return [key, overlay(def as Node, v, image)];
    return [key, v ?? def];
  }));
}
