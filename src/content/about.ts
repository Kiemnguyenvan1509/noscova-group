import type { AboutContent } from "./types";
import { values } from "./data";

/** Text of the "About us" page until it is saved for the first time in /admin/ve-chung-toi. */
export const aboutDefaults: AboutContent = {
  hero: {
    eyebrow: { en: "Who we are", vi: "Chúng tôi là ai" },
    title: { en: "Built on trust.\nDriven by vision.", vi: "Xây dựng trên niềm tin.\nDẫn lối bằng tầm nhìn." },
    text: {
      en: "NOSCOVA GROUP is a diversified group with three businesses — HPO machines, steel materials, and peptides & skin boosters — headquartered in Ho Chi Minh City.",
      vi: "NOSCOVA GROUP là tập đoàn đa ngành với ba lĩnh vực: máy oxy cao áp HPO, vật liệu thép & kim loại, peptide & skin booster — trụ sở tại TP. Hồ Chí Minh.",
    },
    image: "/images/lobby-2.webp",
  },
  story: {
    eyebrow: { en: "Our story", vi: "Câu chuyện" },
    title: { en: "From Ho Chi Minh City to the world.", vi: "Từ TP. Hồ Chí Minh vươn ra thế giới." },
    text: {
      en: "Noscova was founded with a simple belief: that customers deserve products built to international standards, backed by attentive service. Today we partner with carefully selected manufacturers to bring HPO machines, steel materials and peptide and skin booster products to homes, businesses and the beauty industry.",
      vi: "Noscova ra đời với niềm tin rằng khách hàng xứng đáng được tiếp cận sản phẩm đạt chuẩn quốc tế, kèm dịch vụ tận tâm. Ngày nay, chúng tôi hợp tác với các nhà sản xuất được chọn lọc kỹ để mang máy oxy cao áp HPO, vật liệu thép và sản phẩm peptide, skin booster đến gia đình, doanh nghiệp và ngành làm đẹp.",
    },
    image: "/images/lobby-atrium.webp",
    stats: [
      { value: 3, suffix: "", label: { en: "Business sectors", vi: "Lĩnh vực" } },
      { value: 20, suffix: "+", label: { en: "Global partners", vi: "Đối tác quốc tế" } },
    ],
  },
  vision: {
    eyebrow: { en: "What guides us", vi: "Kim chỉ nam" },
    title: { en: "Vision · Mission · Values", vi: "Tầm nhìn · Sứ mệnh · Giá trị" },
  },
  values,
  journey: {
    eyebrow: { en: "Milestones", vi: "Cột mốc" },
    title: { en: "Our journey so far", vi: "Hành trình của chúng tôi" },
  },
  team: {
    eyebrow: { en: "Leadership", vi: "Ban lãnh đạo" },
    title: { en: "The people behind Noscova", vi: "Những người dẫn dắt Noscova" },
    text: { en: "Illustrative portraits and names — to be replaced with official profiles.", vi: "Ảnh và tên minh hoạ — sẽ thay bằng thông tin chính thức." },
  },
  cta: {
    eyebrow: { en: "Join our journey", vi: "Đồng hành cùng chúng tôi" },
    title: { en: "Grow with Noscova.", vi: "Phát triển cùng Noscova." },
    text: { en: "Explore partnership opportunities or join a team that sets new standards.", vi: "Khám phá cơ hội hợp tác hoặc gia nhập đội ngũ đang đặt ra chuẩn mực mới." },
    button: { en: "Contact us", vi: "Liên hệ" },
  },
};
