import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HeroSlider } from "@/components/sections/HeroSlider";
import { BusinessGrid } from "@/components/sections/BusinessGrid";
import { ProductRail } from "@/components/sections/ProductRail";
import { Accordion } from "@/components/sections/Accordion";
import { Marquee, NewsCard, ProjectCard } from "@/components/sections/Cards";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowLink, Button, CircleLink } from "@/components/ui/Button";
import { Counter } from "@/components/motion/Counter";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { ParallaxImage } from "@/components/motion/Parallax";
import { SplitText } from "@/components/motion/SplitText";
import { getBusinesses, getPartners, getPosts, getProducts, getProjects, getServices, getSettings } from "@/lib/cms";
import { alternates } from "@/lib/seo";
import { tr } from "@/lib/utils";
import { CtaBlock } from "@/components/sections/CtaBlock";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { alternates: alternates((await params).locale, "") }; // title and description come from the layout
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const vi = locale === "vi";
  const [settings, businesses, products, services, projects, partners, posts] = await Promise.all([
    getSettings(), getBusinesses(), getProducts(), getServices(), getProjects(), getPartners(), getPosts(),
  ]);
  const stats = settings.stats;

  return (
    <>
      <HeroSlider slides={settings.heroSlides} social={settings.social} />

      {/* ─── Brand statement + counters ─── */}
      <section className="spotlight-center relative overflow-hidden py-32 md:py-44">
        <div className="container-x">
          <SectionHeader
            align="center"
            ghost="NOSCOVA"
            eyebrow={vi ? "Về Noscova Group" : "About Noscova Group"}
            title={vi ? "Tập đoàn đa ngành — công nghệ sức khoẻ, vật liệu công nghiệp và làm đẹp, theo chuẩn quốc tế." : "A diversified group in health technology, industrial materials and beauty — to international standards."}
            text={vi ? "Từ máy oxy cao áp HPO, vật liệu thép đến peptide và skin booster, Noscova quy tụ sản phẩm tin cậy, chuyên môn và mạng lưới đối tác quốc tế dưới một thương hiệu." : "From HPO hyperbaric oxygen machines and steel materials to peptides and skin boosters, Noscova brings together trusted products, expertise and international partnerships under one name."}
          />
          <Stagger className="mt-24 grid grid-cols-2 border-t border-line lg:grid-cols-4">
            {stats.map((s) => (
              <RevealItem key={`${s.value}-${s.label.en}`} className="border-b border-line px-2 py-10 text-center lg:border-b-0 lg:[&:not(:last-child)]:border-r">
                <Counter value={s.value} suffix={s.suffix} className="font-display text-[clamp(52px,6vw,84px)] leading-none text-gold" />
                <p className="mt-4 text-[13px] uppercase tracking-[0.18em] text-silver">{tr(s.label, locale)}</p>
              </RevealItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ─── Businesses ─── */}
      <section className="relative py-24 md:py-32">
        <div className="container-x">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeader
              eyebrow={t("nav.businesses")}
              title={vi ? "Ba lĩnh vực.\nMột chuẩn mực xuất sắc." : "Three businesses.\nOne standard of excellence."}
            />
            <Reveal delay={0.2}>
              <p className="max-w-sm text-[15px] leading-7 text-silver">
                {vi ? "Mỗi lĩnh vực của Noscova được xây dựng trên chất lượng được kiểm chứng, chuyên môn và hợp tác lâu dài." : "Each Noscova business is built on proven quality, expertise and long-term partnerships."}
              </p>
            </Reveal>
          </div>
          <BusinessGrid businesses={businesses} />
        </div>
      </section>

      {/* ─── About split with parallax + offset card ─── */}
      <section className="relative py-24 md:py-36">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
          <div className="relative">
            <ParallaxImage src="/images/lobby-atrium.webp" alt={vi ? "Sảnh trụ sở Noscova" : "Noscova headquarters lobby"} className="aspect-[4/5] rounded-[28px] border border-line" sizes="(min-width:1024px) 50vw, 100vw" />
            <Reveal delay={0.2} className="absolute -bottom-10 -right-4 w-[62%] rounded-[20px] border border-line bg-raised/95 p-7 backdrop-blur md:-right-10">
              <p className="font-display text-[56px] leading-none text-gold"><Counter value={2024} /></p>
              <p className="mt-3 text-[14px] leading-6 text-silver">{vi ? "Thành lập tại TP. Hồ Chí Minh, hướng ra thị trường quốc tế." : "Founded in Ho Chi Minh City, built for the international market."}</p>
            </Reveal>
          </div>
          <div>
            <SectionHeader
              ghost={vi ? "VỀ" : "ABOUT"}
              eyebrow={vi ? "Câu chuyện của chúng tôi" : "Our story"}
              title={vi ? "Xây dựng trên niềm tin. Dẫn lối bằng tầm nhìn." : "Built on trust. Driven by vision."}
              text={vi ? "Noscova ra đời từ niềm tin rằng khách hàng Việt Nam xứng đáng được tiếp cận sản phẩm đạt chuẩn quốc tế — từ công nghệ chăm sóc sức khoẻ, vật liệu công nghiệp đến giải pháp làm đẹp." : "Noscova was founded on a simple belief: that customers in Vietnam deserve products that meet international standards — from health technology and industrial materials to beauty solutions."}
            />
            <Reveal delay={0.25} className="mt-10">
              <CircleLink href="/about-us">{t("common.learnMore")}</CircleLink>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── Products: scroll-driven horizontal rail ─── */}
      <ProductRail products={products} eyebrow={t("nav.products")} title={vi ? "Sản phẩm chọn lọc\ncho từng lĩnh vực." : "Products selected\nfor every business."} />

      {/* ─── Light Apple-style feature ─── */}
      <section className="relative overflow-hidden bg-alabaster pt-28 text-ink md:pt-36">
        <div className="container-x text-center">
          <Reveal y={12}><p className="eyebrow !text-[#6E5F48]">{vi ? "Máy oxy cao áp HPO" : "HPO Machines"}</p></Reveal>
          <SplitText text={vi ? "Thiết kế cho không gian sống." : "Designed for living spaces."} className="mt-6 text-[clamp(46px,7.5vw,112px)] leading-[0.98] tracking-[-0.02em] text-ink" />
          <Reveal delay={0.2}>
            <p className="mx-auto mt-8 max-w-2xl text-[18px] font-light leading-8 text-ink/65">
              {vi ? "Công nghệ Oxy Cao áp trong một thiết kế tinh tế — điều khiển cảm ứng, nhiều mức áp suất, hài hoà từ phòng làm việc đến sân thượng." : "Hyperbaric Oxygen Technology in a refined form — touch control, adjustable pressure levels, at home in a study or on a terrace."}
            </p>
          </Reveal>
          <Reveal delay={0.3} className="mt-10 flex flex-wrap items-center justify-center gap-6">
            <Button href="/our-businesses/hpo-machines" variant="dark">{vi ? "Khám phá máy HPO" : "Explore HPO machines"}</Button>
            <ArrowLink href={{ pathname: "/contact", query: { interest: "hpo-machines" } }} light>{vi ? "Đặt lịch tư vấn" : "Request a consultation"}</ArrowLink>
          </Reveal>
        </div>
        <Reveal y={80} className="relative mx-auto mt-10 aspect-[16/8] max-w-[1500px]">
          <Image src="/images/hpo-skyline.webp" alt={vi ? "Máy oxy cao áp HPO đặt trên sân thượng nhìn ra thành phố" : "HPO machine on a terrace overlooking the city"} fill sizes="100vw" className="object-cover object-center" />
        </Reveal>
      </section>

      {/* ─── Services accordion ─── */}
      <section className="relative py-28 md:py-40">
        <div className="container-x grid gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
          <div>
            <SectionHeader
              eyebrow={vi ? "Dịch vụ" : "Services"}
              title={vi ? "Hơn cả một sản phẩm." : "Beyond the product."}
              text={vi ? "Đồng hành cùng khách hàng từ tư vấn, lắp đặt đến bảo hành và cung ứng — ở cả ba lĩnh vực." : "We support customers from consultation and installation to warranty and supply — across all three businesses."}
            />
            <Reveal delay={0.25} className="mt-10"><ArrowLink href="/products-services">{t("common.learnMore")}</ArrowLink></Reveal>
          </div>
          <Reveal delay={0.15}>
            <Accordion items={services.map((s) => ({ title: tr(s.title, locale), text: tr(s.text, locale), icon: s.icon }))} />
          </Reveal>
        </div>
      </section>

      {/* ─── Vision banner ─── */}
      <section className="relative">
        <ParallaxImage src="/images/atrium.webp" alt="" className="h-[80vh] min-h-[520px]" strength={14} />
        <div className="absolute inset-0 bg-gradient-to-r from-deep/90 via-deep/50 to-transparent" />
        <div className="container-x absolute inset-0 flex flex-col justify-center">
          <Reveal y={12}><p className="eyebrow mb-6">{vi ? "Tầm nhìn quốc tế" : "Global vision"}</p></Reveal>
          <SplitText text={vi ? "Tầm nhìn\nvượt biên giới." : "A vision\nbeyond borders."} className="max-w-2xl text-[clamp(46px,7vw,100px)] leading-[0.98] text-ivory" />
          <Reveal delay={0.25}>
            <p className="mt-7 max-w-md text-[16px] leading-7 text-silver">
              {vi ? "Từ TP. Hồ Chí Minh, Noscova kết nối các nhà sản xuất hàng đầu với gia đình, doanh nghiệp, nhà máy và thương hiệu làm đẹp khắp Đông Nam Á." : "Headquartered in Ho Chi Minh City, Noscova connects world-class manufacturers with homes, businesses, factories and beauty brands across Southeast Asia."}
            </p>
          </Reveal>
          <Reveal delay={0.35} className="mt-10"><CircleLink href="/about-us">{vi ? "Tầm nhìn & sứ mệnh" : "Vision & mission"}</CircleLink></Reveal>
        </div>
      </section>

      {/* ─── Projects ─── */}
      <section className="relative py-28 md:py-40">
        <div className="container-x">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeader ghost={vi ? "DỰ ÁN" : "PROJECTS"} eyebrow={t("nav.projects")} title={vi ? "Dự án tiêu biểu" : "Selected work"} />
            <ArrowLink href="/projects-partners">{t("common.viewAll")}</ArrowLink>
          </div>
          <div className="grid gap-14 md:grid-cols-2 md:gap-10">
            {projects[0] && <Reveal><ProjectCard project={projects[0]} locale={locale} label={t("common.discover")} tall /></Reveal>}
            {projects[1] && <Reveal delay={0.15} className="md:mt-40"><ProjectCard project={projects[1]} locale={locale} label={t("common.discover")} tall /></Reveal>}
          </div>
        </div>
      </section>

      {/* ─── Partners marquee ─── */}
      <section className="pb-28">
        <Reveal y={12}><p className="eyebrow mb-10 text-center">{vi ? "Đối tác tin cậy trên toàn cầu" : "Trusted by partners worldwide"}</p></Reveal>
        <Marquee items={partners} />
      </section>

      {/* ─── News ─── */}
      <section className="relative pb-28 md:pb-40">
        <div className="container-x">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeader eyebrow={vi ? "Tin tức & Hoạt động" : "News & activities"} title={vi ? "Tin mới từ Noscova" : "Latest from Noscova"} />
            <ArrowLink href="/news">{t("common.viewAll")}</ArrowLink>
          </div>
          <Stagger className="grid gap-12 md:grid-cols-3 md:gap-8">
            {posts.slice(0, 3).map((p) => (
              <RevealItem key={p.slug}><NewsCard post={p} locale={locale} readMore={t("common.readMore")} /></RevealItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <CtaBlock
        eyebrow={vi ? "Hợp tác cùng chúng tôi" : "Partner with us"}
        title={vi ? "Cùng kiến tạo\nnhững điều tiếp theo." : "Let’s build what’s next,\ntogether."}
        text={vi ? "Dù bạn cần máy HPO, vật liệu thép hay sản phẩm làm đẹp, đội ngũ của chúng tôi luôn sẵn sàng đồng hành." : "Whether you need HPO machines, steel materials or beauty products, our team is ready to support your growth."}
        primary={vi ? "Liên hệ đội ngũ" : "Contact our team"}
        secondary={t("nav.businesses")}
      />
    </>
  );
}
