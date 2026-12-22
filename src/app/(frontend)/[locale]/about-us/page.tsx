import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBlock } from "@/components/sections/CtaBlock";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ParallaxImage } from "@/components/motion/Parallax";
import { RevealItem, Stagger } from "@/components/motion/Reveal";
import { Counter } from "@/components/motion/Counter";
import { getLeaders, getMilestones, getSettings } from "@/lib/cms";
import { tr } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const vi = locale === "vi";
  return pageMeta(locale, "/about-us", vi ? "Về chúng tôi" : "About Us", vi ? "Câu chuyện, tầm nhìn, sứ mệnh và giá trị cốt lõi của NOSCOVA GROUP." : "The story, vision, mission and core values of NOSCOVA GROUP.");
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const vi = locale === "vi";
  const [leaders, milestones, settings] = await Promise.all([getLeaders(), getMilestones(), getSettings()]);
  const values = settings.values;
  return (
    <>
      <PageHero
        crumbs={[{ label: vi ? "Trang chủ" : "Home", href: "/" }, { label: vi ? "Về chúng tôi" : "About Us" }]}
        ghost={vi ? "VỀ" : "ABOUT"}
        eyebrow={vi ? "Chúng tôi là ai" : "Who we are"}
        title={vi ? "Xây dựng trên niềm tin.\nDẫn lối bằng tầm nhìn." : "Built on trust.\nDriven by vision."}
        text={vi ? "NOSCOVA GROUP là tập đoàn đa ngành với ba lĩnh vực: máy oxy cao áp HPO, vật liệu thép & kim loại, peptide & skin booster — trụ sở tại TP. Hồ Chí Minh." : "NOSCOVA GROUP is a diversified group with three businesses — HPO machines, steel materials, and peptides & skin boosters — headquartered in Ho Chi Minh City."}
        image="/images/lobby-2.webp"
      />

      <section className="py-28 md:py-40">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
          <ParallaxImage src="/images/lobby-atrium.webp" alt="" className="aspect-[4/5] rounded-[28px] border border-line" sizes="(min-width:1024px) 50vw, 100vw" />
          <div>
            <SectionHeader
              eyebrow={vi ? "Câu chuyện" : "Our story"}
              title={vi ? "Từ TP. Hồ Chí Minh vươn ra thế giới." : "From Ho Chi Minh City to the world."}
              text={vi ? "Noscova ra đời với niềm tin rằng khách hàng xứng đáng được tiếp cận sản phẩm đạt chuẩn quốc tế, kèm dịch vụ tận tâm. Ngày nay, chúng tôi hợp tác với các nhà sản xuất được chọn lọc kỹ để mang máy oxy cao áp HPO, vật liệu thép và sản phẩm peptide, skin booster đến gia đình, doanh nghiệp và ngành làm đẹp." : "Noscova was founded with a simple belief: that customers deserve products built to international standards, backed by attentive service. Today we partner with carefully selected manufacturers to bring HPO machines, steel materials and peptide and skin booster products to homes, businesses and the beauty industry."}
            />
            <Stagger className="mt-12 grid grid-cols-2 gap-8 border-t border-line pt-10">
              <RevealItem><Counter value={3} className="font-display text-[60px] leading-none text-gold" /><p className="mt-3 text-[13px] uppercase tracking-[0.18em] text-silver">{vi ? "Lĩnh vực" : "Business sectors"}</p></RevealItem>
              <RevealItem><Counter value={20} suffix="+" className="font-display text-[60px] leading-none text-gold" /><p className="mt-3 text-[13px] uppercase tracking-[0.18em] text-silver">{vi ? "Đối tác quốc tế" : "Global partners"}</p></RevealItem>
            </Stagger>
          </div>
        </div>
      </section>

      <section className="spotlight-center py-28 md:py-36">
        <div className="container-x">
          <SectionHeader align="center" ghost="VALUES" eyebrow={vi ? "Kim chỉ nam" : "What guides us"} title={vi ? "Tầm nhìn · Sứ mệnh · Giá trị" : "Vision · Mission · Values"} />
          <Stagger className="mt-20 grid gap-6 md:grid-cols-3">
            {values.map((v) => (
              <RevealItem key={v.n} className="group relative overflow-hidden rounded-[24px] border border-line bg-raised/70 p-10 transition-colors duration-700 hover:border-gold/40">
                <span aria-hidden className="outline-num absolute -right-2 -top-4 text-[150px] opacity-40 transition-opacity duration-700 group-hover:opacity-100">{v.n}</span>
                <span className="grid h-14 w-14 place-items-center rounded-full border border-gold/50 font-display text-[22px] text-gold">{v.n}</span>
                <h3 className="mt-8 text-[36px] text-ivory">{tr(v.title, locale)}</h3>
                <p className="mt-4 text-[15px] leading-7 text-silver">{tr(v.text, locale)}</p>
              </RevealItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="py-28 md:py-36">
        <div className="container-x">
          <SectionHeader eyebrow={vi ? "Cột mốc" : "Milestones"} title={vi ? "Hành trình của chúng tôi" : "Our journey so far"} />
          <Stagger className="mt-20 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
            {milestones.map((m) => (
              <RevealItem key={m.year} className="relative pr-8 pt-10">
                <span className="absolute -top-[6px] left-0 h-[11px] w-[11px] rounded-full bg-gold shadow-[0_0_20px_4px_rgba(205,190,163,.35)]" />
                <p className="font-display text-[56px] leading-none text-gold">{m.year}</p>
                <p className="mt-4 max-w-[240px] text-[15px] leading-7 text-silver">{tr(m.text, locale)}</p>
              </RevealItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="pb-28 md:pb-40">
        <div className="container-x">
          <SectionHeader eyebrow={vi ? "Ban lãnh đạo" : "Leadership"} title={vi ? "Những người dẫn dắt Noscova" : "The people behind Noscova"} text={vi ? "Ảnh và tên minh hoạ — sẽ thay bằng thông tin chính thức." : "Illustrative portraits and names — to be replaced with official profiles."} />
          <Stagger className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {leaders.map((l, n) => (
              <RevealItem key={n} className="group">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[24px] border border-line">
                  <Image src={l.image} alt={l.name} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover grayscale-[30%] transition-all duration-[1.2s] group-hover:scale-105 group-hover:grayscale-0" />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep/80 to-transparent" />
                </div>
                <h3 className="mt-6 text-[26px] text-ivory">{l.name}</h3>
                <p className="eyebrow mt-2">{tr(l.role, locale)}</p>
              </RevealItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaBlock eyebrow={vi ? "Đồng hành cùng chúng tôi" : "Join our journey"} title={vi ? "Phát triển cùng Noscova." : "Grow with Noscova."} text={vi ? "Khám phá cơ hội hợp tác hoặc gia nhập đội ngũ đang đặt ra chuẩn mực mới." : "Explore partnership opportunities or join a team that sets new standards."} primary={vi ? "Liên hệ" : "Contact us"} />
    </>
  );
}
