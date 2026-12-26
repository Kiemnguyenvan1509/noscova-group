import type { Business, Leader, Milestone, Post, Product, Project, Service, L } from "./types";

/**
 * SAMPLE CONTENT — seeded into Payload CMS. Business lines follow the client brief
 * (HPO machines · steel materials · peptides & skin boosters). Photos of HPO machines
 * are the client's own; specifications marked "typical" must be confirmed by the client.
 */

export const site = {
  name: "NOSCOVA GROUP",
  email: "hello@noscova.com",
  hotline: "+84 (0) 000 000 000",
  address: { en: "[Street address], Ho Chi Minh City, Vietnam", vi: "[Địa chỉ], TP. Hồ Chí Minh, Việt Nam" } as L,
  hours: { en: "Mon – Fri · 8:30 – 17:30\nSat · 8:30 – 12:00", vi: "Thứ 2 – Thứ 6 · 8:30 – 17:30\nThứ 7 · 8:30 – 12:00" } as L,
  social: [
    { label: "FB", name: "Facebook", href: "https://www.facebook.com/noscovagroup.offical" },
    { label: "IN", name: "LinkedIn", href: "#" },
    { label: "YT", name: "YouTube", href: "#" },
  ],
};

export const heroSlides: { image: string; eyebrow: L; title: L; text: L; hasLogo?: boolean }[] = [
  {
    // The photo shows the logo: it stays clear, only the title appears, in small letters.
    hasLogo: true,
    image: "/images/hero-wall.webp",
    eyebrow: { en: "Noscova Group", vi: "Noscova Group" },
    title: { en: "Health · Industry · Beauty — Worldwide", vi: "Sức khoẻ · Công nghiệp · Làm đẹp — Vươn tầm quốc tế" },
    text: {
      en: "A diversified group in HPO machines, steel materials, and peptides & skin boosters.",
      vi: "Tập đoàn đa ngành: máy oxy cao áp HPO, vật liệu thép & kim loại, peptide & skin booster.",
    },
  },
  {
    image: "/images/hpo-terrace-night.webp",
    eyebrow: { en: "HPO Machines", vi: "Máy oxy cao áp HPO" },
    title: { en: "Oxygen, Elevated", vi: "Nâng tầm từng hơi thở" },
    text: {
      en: "Advanced hyperbaric oxygen machines featuring Hyperbaric Oxygen Technology — designed for homes, clinics and wellness centres.",
      vi: "Máy oxy cao áp tiên tiến ứng dụng Công nghệ Oxy Cao áp — thiết kế cho không gian sống, phòng khám và trung tâm wellness.",
    },
  },
  {
    image: "/images/steel-stainless.webp",
    eyebrow: { en: "Steel Materials", vi: "Vật liệu thép" },
    title: { en: "Materials Built to Last", vi: "Vật liệu cho mọi công trình" },
    text: {
      en: "Stainless steel, carbon steel, aluminium and galvanized materials to meet diverse industrial requirements.",
      vi: "Inox, thép carbon, nhôm và thép mạ kẽm đáp ứng đa dạng yêu cầu công nghiệp.",
    },
  },
  {
    image: "/images/vials.webp",
    eyebrow: { en: "Peptides & Skin Boosters", vi: "Peptide & Skin Booster" },
    title: { en: "The Science of Beautiful Skin", vi: "Khoa học cho làn da đẹp" },
    text: {
      en: "Peptide and skin booster products designed for applications in the beauty and skincare industry.",
      vi: "Sản phẩm peptide và skin booster dành cho ứng dụng trong ngành làm đẹp và chăm sóc da.",
    },
  },
];

export const stats: { value: number; suffix: string; label: L }[] = [
  { value: 3, suffix: "", label: { en: "Business pillars", vi: "Lĩnh vực trọng tâm" } },
  { value: 4, suffix: "", label: { en: "Metal material lines", vi: "Dòng vật liệu kim loại" } },
  { value: 20, suffix: "+", label: { en: "International partners", vi: "Đối tác quốc tế" } },
  { value: 15, suffix: "K+", label: { en: "Community followers", vi: "Người theo dõi" } },
];

export const businesses: Business[] = [
  {
    slug: "hpo-machines",
    index: "01",
    title: { en: "HPO Machines", vi: "Máy oxy cao áp HPO" },
    short: { en: "Advanced hyperbaric oxygen machines featuring Hyperbaric Oxygen Technology.", vi: "Máy oxy cao áp tiên tiến ứng dụng Công nghệ Oxy Cao áp (Hyperbaric Oxygen Technology)." },
    description: {
      en: "Our HPO machines bring Hyperbaric Oxygen Technology into refined, space-conscious chambers — with intelligent touch control, adjustable pressure levels and premium seating. We support every installation, from private residences to clinics and wellness centres.",
      vi: "Máy HPO đưa Công nghệ Oxy Cao áp vào những buồng thiết kế tinh tế, gọn gàng — điều khiển cảm ứng thông minh, nhiều mức áp suất và ghế ngồi cao cấp. Chúng tôi đồng hành từ khâu tư vấn đến lắp đặt cho tư gia, phòng khám và trung tâm wellness.",
    },
    capabilities: [
      { en: "Seated hyperbaric chambers in multiple finishes", vi: "Buồng oxy cao áp dạng ngồi, nhiều màu hoàn thiện" },
      { en: "Smart touch control · 1.3 – 2.0 ATA pressure levels", vi: "Điều khiển cảm ứng · mức áp suất 1.3 – 2.0 ATA" },
      { en: "Consultation, installation & after-sales service", vi: "Tư vấn, lắp đặt & dịch vụ hậu mãi" },
    ],
    notice: {
      en: "HPO machines are wellness equipment. Information on this website is for reference only and does not replace professional medical advice — please consult a qualified specialist before use.",
      vi: "Máy HPO là thiết bị chăm sóc sức khoẻ. Thông tin trên website chỉ mang tính tham khảo, không thay thế tư vấn y khoa — vui lòng tham khảo ý kiến chuyên gia trước khi sử dụng.",
    },
    image: "/images/hpo-terrace-night.webp",
  },
  {
    slug: "steel-materials",
    index: "02",
    title: { en: "Steel Materials", vi: "Vật liệu thép & kim loại" },
    short: { en: "Stainless steel, carbon steel, aluminium and galvanized materials for diverse industrial requirements.", vi: "Inox, thép carbon, nhôm và thép mạ kẽm đáp ứng đa dạng yêu cầu công nghiệp." },
    description: {
      en: "A wide range of stainless steel, carbon steel, aluminium and galvanized materials to meet diverse industrial requirements — sourced to specification, with clear documentation and dependable delivery for manufacturers, fabricators and contractors.",
      vi: "Danh mục đa dạng inox, thép carbon, nhôm và thép mạ kẽm đáp ứng nhiều yêu cầu công nghiệp — cung ứng theo quy cách, chứng từ rõ ràng và giao hàng đúng hẹn cho nhà máy, xưởng gia công và nhà thầu.",
    },
    capabilities: [
      { en: "Stainless steel & carbon steel", vi: "Inox & thép carbon" },
      { en: "Aluminium & galvanized materials", vi: "Nhôm & thép mạ kẽm" },
      { en: "Supply to project specifications", vi: "Cung ứng theo quy cách dự án" },
    ],
    image: "/images/steel-stainless.webp",
  },
  {
    slug: "peptides-skin-boosters",
    index: "03",
    title: { en: "Peptides & Skin Boosters", vi: "Peptide & Skin Booster" },
    short: { en: "Peptide and skin booster products designed for applications in the beauty and skincare industry.", vi: "Sản phẩm peptide và skin booster dành cho ngành làm đẹp và chăm sóc da." },
    description: {
      en: "Peptide and skin booster products designed for applications in the beauty and skincare industry — selected for quality and consistency, and supplied to clinics, spas and skincare brands with full product documentation.",
      vi: "Sản phẩm peptide và skin booster dành cho ứng dụng trong ngành làm đẹp và chăm sóc da — chọn lọc vì chất lượng và độ ổn định, cung cấp cho phòng khám, spa và thương hiệu mỹ phẩm kèm đầy đủ hồ sơ sản phẩm.",
    },
    capabilities: [
      { en: "Peptide products & ingredients", vi: "Sản phẩm & nguyên liệu peptide" },
      { en: "Skin boosters for professionals", vi: "Skin booster cho chuyên gia" },
      { en: "Product documentation & support", vi: "Hồ sơ sản phẩm & hỗ trợ" },
    ],
    notice: {
      en: "Products are intended for professional use in the beauty and skincare industry, in accordance with applicable regulations. Information is for reference only.",
      vi: "Sản phẩm dành cho chuyên gia trong ngành làm đẹp và chăm sóc da, sử dụng theo quy định hiện hành. Thông tin chỉ mang tính tham khảo.",
    },
    image: "/images/vials.webp",
  },
];

const spec = (en: string, vi: string, ven: string, vvi = ven) => ({ label: { en, vi }, value: { en: ven, vi: vvi } });
const pressure = spec("Pressure levels", "Mức áp suất", "1.3 · 1.5 · 1.8 · 2.0 ATA");
const control = spec("Control", "Điều khiển", "Touch panel — O₂, temperature, humidity, timer", "Màn hình cảm ứng — O₂, nhiệt độ, độ ẩm, hẹn giờ");

export const products: Product[] = [
  {
    slug: "hpo-chamber-onyx-black",
    business: "hpo-machines",
    name: "HPO Chamber — Onyx Black",
    category: { en: "Seated chamber", vi: "Buồng dạng ngồi" },
    short: { en: "A sculpted seated chamber with a gloss black shell and separate oxygen unit.", vi: "Buồng ngồi vỏ đen bóng, thiết kế điêu khắc cùng bộ cấp oxy rời." },
    description: {
      en: "A seated hyperbaric oxygen chamber with a gloss black shell, wide panoramic window and premium reclining seat. Pressure, oxygen concentration and session time are managed from an intuitive touch panel, while the separate oxygen unit keeps the chamber quiet.",
      vi: "Buồng oxy cao áp dạng ngồi với vỏ đen bóng, ô kính toàn cảnh rộng và ghế ngả cao cấp. Áp suất, nồng độ oxy và thời gian được điều khiển trên màn hình cảm ứng trực quan; bộ cấp oxy đặt rời giúp buồng vận hành êm.",
    },
    specs: [spec("Type", "Loại", "Seated hyperbaric chamber", "Buồng oxy cao áp dạng ngồi"), pressure, control, spec("Finish", "Màu hoàn thiện", "Onyx black", "Đen Onyx")],
    image: "/images/hpo-black.webp",
    gallery: ["/images/hpo-black-blue.webp", "/images/hpo-black-glow.webp", "/images/hpo-seat.webp", "/images/hpo-panel.webp", "/images/hpo-models.webp", "/images/hpo-terrace-night.webp"],
    featured: true,
  },
  {
    slug: "hpo-chamber-pearl-white",
    business: "hpo-machines",
    name: "HPO Chamber — Pearl White",
    category: { en: "Seated chamber", vi: "Buồng dạng ngồi" },
    short: { en: "A bright, minimal chamber that sits naturally in homes and private suites.", vi: "Buồng màu trắng ngọc tối giản, hài hoà với không gian sống và phòng riêng." },
    description: {
      en: "The Pearl White chamber pairs a soft white shell with a quilted leather seat and integrated touch control — designed to blend into residences, private suites and boutique wellness spaces.",
      vi: "Buồng Pearl White kết hợp vỏ trắng mềm mại với ghế da chần cao cấp và màn hình điều khiển tích hợp — thiết kế để hoà vào tư gia, phòng riêng và không gian wellness boutique.",
    },
    specs: [spec("Type", "Loại", "Seated hyperbaric chamber", "Buồng oxy cao áp dạng ngồi"), pressure, control, spec("Finish", "Màu hoàn thiện", "Pearl white", "Trắng ngọc")],
    image: "/images/hpo-white.webp",
    gallery: ["/images/hpo-white-blue.webp", "/images/hpo-white-red.webp", "/images/hpo-study.webp", "/images/hpo-skyline.webp", "/images/hpo-theater.webp", "/images/hpo-bedroom.webp", "/images/hpo-closet.webp"],
    featured: true,
  },
  {
    slug: "stainless-steel",
    business: "steel-materials",
    name: "Stainless Steel",
    category: { en: "Stainless", vi: "Inox" },
    short: { en: "Corrosion-resistant stainless steel for fabrication, equipment and architecture.", vi: "Inox chống ăn mòn cho gia công, thiết bị và kiến trúc." },
    description: {
      en: "Stainless steel in common grades and finishes for manufacturing, food and medical equipment, architecture and general fabrication — supplied to your required dimensions and documentation.",
      vi: "Inox với các mác và bề mặt thông dụng cho sản xuất, thiết bị thực phẩm – y tế, kiến trúc và gia công — cung cấp theo kích thước và chứng từ yêu cầu.",
    },
    specs: [spec("Typical grades", "Mác thép thông dụng", "201 · 304 · 316L"), spec("Forms", "Quy cách", "Sheet · coil · pipe · bar", "Tấm · cuộn · ống · cây"), spec("Finishes", "Bề mặt", "2B · BA · No.4 · HL"), spec("Documentation", "Chứng từ", "Mill test certificate on request", "Chứng chỉ xuất xưởng theo yêu cầu")],
    image: "/images/steel-stainless.webp",
    featured: true,
  },
  {
    slug: "carbon-steel",
    business: "steel-materials",
    name: "Carbon Steel",
    category: { en: "Carbon steel", vi: "Thép carbon" },
    short: { en: "Structural and general-purpose carbon steel for industry and construction.", vi: "Thép carbon kết cấu và đa dụng cho công nghiệp, xây dựng." },
    description: {
      en: "Hot-rolled and cold-rolled carbon steel for structures, machinery and fabrication, supplied in standard and project-specific dimensions.",
      vi: "Thép carbon cán nóng và cán nguội cho kết cấu, máy móc và gia công, cung cấp theo kích thước tiêu chuẩn hoặc theo dự án.",
    },
    specs: [spec("Typical grades", "Mác thép thông dụng", "SS400 · Q235 · Q345"), spec("Forms", "Quy cách", "Plate · coil · section · pipe", "Tấm · cuộn · thép hình · ống"), spec("Process", "Công nghệ", "Hot-rolled · cold-rolled", "Cán nóng · cán nguội")],
    image: "/images/steel-carbon.webp",
  },
  {
    slug: "aluminium",
    business: "steel-materials",
    name: "Aluminium",
    category: { en: "Aluminium", vi: "Nhôm" },
    short: { en: "Lightweight aluminium sheet, coil and profiles for industrial use.", vi: "Nhôm tấm, cuộn và định hình nhẹ, bền cho công nghiệp." },
    description: {
      en: "Lightweight, corrosion-resistant aluminium for enclosures, transport, signage, interiors and fabrication — available in a range of alloys and tempers.",
      vi: "Nhôm nhẹ, chống ăn mòn cho vỏ thiết bị, giao thông, biển hiệu, nội thất và gia công — nhiều loại hợp kim và độ cứng.",
    },
    specs: [spec("Typical alloys", "Hợp kim thông dụng", "1050 · 3003 · 5052 · 6061"), spec("Forms", "Quy cách", "Sheet · coil · profile", "Tấm · cuộn · định hình")],
    image: "/images/steel-aluminium.webp",
  },
  {
    slug: "galvanized-steel",
    business: "steel-materials",
    name: "Galvanized Steel",
    category: { en: "Galvanized", vi: "Mạ kẽm" },
    short: { en: "Zinc-coated steel for long-lasting protection in demanding environments.", vi: "Thép mạ kẽm bảo vệ bền lâu trong môi trường khắc nghiệt." },
    description: {
      en: "Galvanized steel sheet, coil and pipe with a protective zinc coating — suited to construction, ducting, roofing and outdoor structures.",
      vi: "Thép tấm, cuộn và ống mạ kẽm với lớp phủ bảo vệ — phù hợp cho xây dựng, ống gió, mái lợp và kết cấu ngoài trời.",
    },
    specs: [spec("Coating", "Lớp mạ", "Hot-dip / electro-galvanized", "Mạ nhúng nóng / mạ điện"), spec("Forms", "Quy cách", "Sheet · coil · pipe", "Tấm · cuộn · ống")],
    image: "/images/steel-galvanized.webp",
  },
  {
    slug: "peptide-solutions",
    business: "peptides-skin-boosters",
    name: "Peptide Solutions",
    category: { en: "Peptides", vi: "Peptide" },
    short: { en: "Peptide products designed for professional skincare applications.", vi: "Sản phẩm peptide cho ứng dụng chăm sóc da chuyên nghiệp." },
    description: {
      en: "A selection of peptide products for the beauty and skincare industry, supplied to clinics, spas and skincare brands with complete product documentation.",
      vi: "Danh mục sản phẩm peptide cho ngành làm đẹp và chăm sóc da, cung cấp cho phòng khám, spa và thương hiệu mỹ phẩm kèm đầy đủ hồ sơ sản phẩm.",
    },
    specs: [spec("Application", "Ứng dụng", "Professional skincare", "Chăm sóc da chuyên nghiệp"), spec("For", "Đối tượng", "Clinics · spas · skincare brands", "Phòng khám · spa · thương hiệu mỹ phẩm")],
    image: "/images/lab.webp",
  },
  {
    slug: "skin-boosters",
    business: "peptides-skin-boosters",
    name: "Skin Boosters",
    category: { en: "Skin boosters", vi: "Skin booster" },
    short: { en: "Skin booster products for the beauty and skincare industry.", vi: "Sản phẩm skin booster cho ngành làm đẹp và chăm sóc da." },
    description: {
      en: "Skin booster products designed for applications in the beauty and skincare industry, for use by trained professionals in accordance with applicable regulations.",
      vi: "Sản phẩm skin booster dành cho ứng dụng trong ngành làm đẹp và chăm sóc da, do chuyên gia được đào tạo sử dụng theo quy định hiện hành.",
    },
    specs: [spec("Application", "Ứng dụng", "Beauty & skincare", "Làm đẹp & chăm sóc da"), spec("Use", "Sử dụng", "Professional use only", "Chỉ dành cho chuyên gia")],
    image: "/images/injectable.webp",
    featured: true,
  },
];

export const services: Service[] = [
  { icon: "consult", title: { en: "Consultation & Sourcing", vi: "Tư vấn & tìm nguồn" }, text: { en: "Guidance to choose the right machine, material or product for your needs.", vi: "Tư vấn chọn đúng thiết bị, vật liệu hay sản phẩm cho nhu cầu của bạn." } },
  { icon: "train", title: { en: "Installation & Training", vi: "Lắp đặt & hướng dẫn" }, text: { en: "On-site installation and hands-on operating guidance for HPO machines.", vi: "Lắp đặt tận nơi và hướng dẫn vận hành máy HPO." } },
  { icon: "shield", title: { en: "Warranty & After-sales", vi: "Bảo hành & hậu mãi" }, text: { en: "Responsive support and genuine parts after every purchase.", vi: "Hỗ trợ nhanh chóng, linh kiện chính hãng sau mỗi đơn hàng." } },
  { icon: "truck", title: { en: "Logistics & Supply", vi: "Vận chuyển & cung ứng" }, text: { en: "Reliable import, documentation and delivery across all three businesses.", vi: "Nhập khẩu, chứng từ và giao hàng tin cậy cho cả ba lĩnh vực." } },
];

export const projects: Project[] = [
  {
    slug: "hpo-private-residences",
    category: { en: "HPO · Residential", vi: "HPO · Tư gia" },
    year: "2026",
    title: { en: "HPO wellness suites for private residences", vi: "Không gian HPO cho tư gia cao cấp" },
    excerpt: { en: "Consultation, placement and installation of HPO chambers in private homes.", vi: "Tư vấn bố trí và lắp đặt buồng HPO trong không gian sống riêng." },
    image: "/images/hpo-study.webp",
  },
  {
    slug: "hpo-wellness-centres",
    category: { en: "HPO · Wellness", vi: "HPO · Wellness" },
    year: "2026",
    title: { en: "HPO solutions for wellness centres", vi: "Giải pháp HPO cho trung tâm wellness" },
    excerpt: { en: "Multi-chamber set-ups with operator guidance and after-sales care.", vi: "Bố trí nhiều buồng, hướng dẫn vận hành và chăm sóc hậu mãi." },
    image: "/images/hpo-theater.webp",
  },
  {
    slug: "industrial-steel-supply",
    category: { en: "Steel · Industrial", vi: "Thép · Công nghiệp" },
    year: "2026",
    title: { en: "Steel and metal supply for industrial projects", vi: "Cung ứng thép & kim loại cho dự án công nghiệp" },
    excerpt: { en: "Stainless, carbon, aluminium and galvanized materials to specification.", vi: "Inox, thép carbon, nhôm và thép mạ kẽm theo quy cách." },
    image: "/images/steel-galvanized.webp",
  },
  {
    slug: "skincare-partnerships",
    category: { en: "Beauty · Partnerships", vi: "Làm đẹp · Hợp tác" },
    year: "2025",
    title: { en: "Peptide & skin booster supply for skincare partners", vi: "Cung ứng peptide & skin booster cho đối tác làm đẹp" },
    excerpt: { en: "Long-term supply for clinics, spas and skincare brands.", vi: "Cung ứng dài hạn cho phòng khám, spa và thương hiệu mỹ phẩm." },
    image: "/images/microscope.webp",
  },
];

export const partners = ["AURELIA MED", "DERMA LAB", "VITALIS", "LUMEN", "NORDIC CARE", "SEOUL BIO", "MEDIVA", "PURE SKIN", "HELIX", "ORIGIN"];

export const testimonial = {
  quote: {
    en: "Noscova brings more than products. They bring the guidance, service and long-term commitment that a partnership truly needs.",
    vi: "Noscova mang đến nhiều hơn sản phẩm. Họ mang đến sự tư vấn, dịch vụ và cam kết lâu dài mà một mối quan hệ hợp tác thực sự cần.",
  } as L,
  author: "Partner name",
  role: { en: "Director, Partner Company", vi: "Giám đốc, Doanh nghiệp đối tác" } as L,
};

export const posts: Post[] = [
  {
    slug: "introducing-hpo-machines",
    category: { en: "Products", vi: "Sản phẩm" },
    date: "2026-12-15",
    title: { en: "Introducing HPO machines with Hyperbaric Oxygen Technology", vi: "Ra mắt máy oxy cao áp HPO ứng dụng Công nghệ Oxy Cao áp" },
    excerpt: { en: "Seated hyperbaric chambers designed for homes, clinics and wellness centres.", vi: "Buồng oxy cao áp dạng ngồi cho tư gia, phòng khám và trung tâm wellness." },
    body: [
      { en: "Noscova Group introduces a range of HPO machines featuring Hyperbaric Oxygen Technology, with intelligent touch control and adjustable pressure levels from 1.3 to 2.0 ATA.", vi: "Noscova Group giới thiệu dòng máy HPO ứng dụng Công nghệ Oxy Cao áp, điều khiển cảm ứng thông minh và nhiều mức áp suất từ 1.3 đến 2.0 ATA." },
      { en: "Available in Onyx Black and Pearl White, the chambers are designed to sit naturally in private residences as well as professional wellness spaces.", vi: "Với hai phiên bản Đen Onyx và Trắng ngọc, buồng HPO được thiết kế để hài hoà cả trong tư gia lẫn không gian wellness chuyên nghiệp." },
    ],
    image: "/images/hpo-seat.webp",
    featured: true,
  },
  {
    slug: "steel-materials-portfolio",
    category: { en: "Products", vi: "Sản phẩm" },
    date: "2026-12-08",
    title: { en: "A complete steel materials portfolio", vi: "Danh mục vật liệu thép đầy đủ" },
    excerpt: { en: "Stainless, carbon steel, aluminium and galvanized materials under one roof.", vi: "Inox, thép carbon, nhôm và thép mạ kẽm tại một đầu mối." },
    body: [{ en: "Our steel materials business supplies stainless steel, carbon steel, aluminium and galvanized materials to meet diverse industrial requirements.", vi: "Lĩnh vực vật liệu thép cung ứng inox, thép carbon, nhôm và thép mạ kẽm đáp ứng đa dạng yêu cầu công nghiệp." }],
    image: "/images/steel-stainless.webp",
  },
  {
    slug: "peptides-skin-boosters-beauty-industry",
    category: { en: "Products", vi: "Sản phẩm" },
    date: "2026-12-01",
    title: { en: "Peptides & skin boosters for the beauty industry", vi: "Peptide & skin booster cho ngành làm đẹp" },
    excerpt: { en: "Products designed for applications in beauty and skincare.", vi: "Sản phẩm dành cho ứng dụng làm đẹp và chăm sóc da." },
    body: [{ en: "We supply peptide and skin booster products designed for applications in the beauty and skincare industry, with full product documentation for professional partners.", vi: "Chúng tôi cung cấp sản phẩm peptide và skin booster cho ngành làm đẹp và chăm sóc da, kèm đầy đủ hồ sơ sản phẩm cho đối tác chuyên nghiệp." }],
    image: "/images/vials.webp",
  },
  {
    slug: "hpo-touch-control",
    category: { en: "Products", vi: "Sản phẩm" },
    date: "2026-11-24",
    title: { en: "A closer look at HPO smart touch control", vi: "Cận cảnh bảng điều khiển cảm ứng của máy HPO" },
    excerpt: { en: "Pressure, oxygen, temperature and timer — all on one screen.", vi: "Áp suất, oxy, nhiệt độ và hẹn giờ — trên một màn hình." },
    body: [{ en: "The touch panel displays oxygen concentration, temperature, humidity and cumulative hours, and lets users select pressure presets and session time with a single tap.", vi: "Màn hình cảm ứng hiển thị nồng độ oxy, nhiệt độ, độ ẩm và tổng giờ sử dụng; người dùng chọn mức áp suất và thời gian chỉ với một chạm." }],
    image: "/images/hpo-panel.webp",
  },
  {
    slug: "hpo-manufacturing-partner",
    category: { en: "Partnerships", vi: "Hợp tác" },
    date: "2026-11-10",
    title: { en: "Inside the HPO production line", vi: "Bên trong dây chuyền sản xuất máy HPO" },
    excerpt: { en: "How every chamber is assembled and checked before delivery.", vi: "Mỗi buồng được lắp ráp và kiểm tra thế nào trước khi giao." },
    body: [{ en: "A look inside the production facility where HPO chambers are fabricated, assembled and inspected before delivery to our customers.", vi: "Cùng nhìn vào nhà xưởng nơi buồng HPO được gia công, lắp ráp và kiểm tra trước khi giao đến khách hàng." }],
    image: "/images/hpo-factory.webp",
  },
  {
    slug: "new-brand-identity",
    category: { en: "Company", vi: "Công ty" },
    date: "2026-10-20",
    title: { en: "Noscova Group unveils its new brand identity", vi: "Noscova Group ra mắt bộ nhận diện thương hiệu mới" },
    excerpt: { en: "A refined identity for a diversified, international group.", vi: "Bộ nhận diện tinh tế cho một tập đoàn đa ngành, vươn tầm quốc tế." },
    body: [{ en: "Our new identity reflects the precision, care and international ambition behind every Noscova business.", vi: "Bộ nhận diện mới phản ánh sự chính xác, tận tâm và khát vọng quốc tế đằng sau mỗi lĩnh vực của Noscova." }],
    image: "/images/lobby-2.webp",
  },
];

export const leaders: Leader[] = [
  { name: "Full Name", role: { en: "Chairman & Founder", vi: "Chủ tịch & Nhà sáng lập" }, image: "/images/leader-1.webp" },
  { name: "Full Name", role: { en: "Chief Executive Officer", vi: "Tổng Giám đốc" }, image: "/images/leader-2.webp" },
  { name: "Full Name", role: { en: "Business Director", vi: "Giám đốc Kinh doanh" }, image: "/images/leader-3.webp" },
];

export const milestones: Milestone[] = [
  { year: "2024", text: { en: "Noscova founded in Ho Chi Minh City.", vi: "Noscova thành lập tại TP. Hồ Chí Minh." } },
  { year: "2025", text: { en: "First international supply partnerships.", vi: "Ký kết các hợp tác cung ứng quốc tế đầu tiên." } },
  { year: "2026", text: { en: "Noscova Group brand with three business pillars.", vi: "Ra mắt thương hiệu Noscova Group với ba lĩnh vực trọng tâm." } },
  { year: "Next", text: { en: "Regional expansion across Southeast Asia.", vi: "Mở rộng ra khu vực Đông Nam Á." } },
];

export const values: { n: string; title: L; text: L }[] = [
  { n: "I", title: { en: "Vision", vi: "Tầm nhìn" }, text: { en: "To become a trusted, diversified group in Southeast Asia — recognised for quality in health technology, industrial materials and beauty.", vi: "Trở thành tập đoàn đa ngành đáng tin cậy tại Đông Nam Á — được công nhận về chất lượng trong công nghệ sức khoẻ, vật liệu công nghiệp và làm đẹp." } },
  { n: "II", title: { en: "Mission", vi: "Sứ mệnh" }, text: { en: "To connect customers with world-class machines, materials and products, delivered with expertise, integrity and lasting support.", vi: "Kết nối khách hàng với thiết bị, vật liệu và sản phẩm đẳng cấp quốc tế, bằng chuyên môn, chính trực và sự hỗ trợ lâu dài." } },
  { n: "III", title: { en: "Core Values", vi: "Giá trị cốt lõi" }, text: { en: "Integrity in every partnership. Excellence in every product. Care in every detail. Vision in every decision.", vi: "Chính trực trong mọi hợp tác. Xuất sắc trong mọi sản phẩm. Tận tâm trong từng chi tiết. Tầm nhìn trong mọi quyết định." } },
];
