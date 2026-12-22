import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBlock } from "@/components/sections/CtaBlock";
import { Marquee, ProjectCard } from "@/components/sections/Cards";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { getPartners, getProjects, getSettings } from "@/lib/cms";
import { tr } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const vi = locale === "vi";
  return pageMeta(locale, "/projects-partners", vi ? "Dự án & Đối tác" : "Projects & Partners", vi ? "Các dự án tiêu biểu và đối tác của NOSCOVA GROUP." : "Selected projects and partners of NOSCOVA GROUP.");
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const vi = locale === "vi";
  const label = vi ? "Khám phá" : "Discover";
  const [partners, projects, settings] = await Promise.all([getPartners(), getProjects(), getSettings()]);
  const testimonial = settings.testimonial;
  return (
    <>
      <PageHero
        crumbs={[{ label: vi ? "Trang chủ" : "Home", href: "/" }, { label: vi ? "Dự án & Đối tác" : "Projects & Partners" }]}
        ghost={vi ? "DỰ ÁN" : "PROJECTS"}
        eyebrow={vi ? "Dự án & Đối tác" : "Projects & Partners"}
        title={vi ? "Hợp tác kiến tạo\ndiện mạo ngành." : "Partnerships that\nshape the industry."}
        text={vi ? "Từ không gian HPO cho tư gia đến cung ứng vật liệu cho dự án công nghiệp — một số dự án tiêu biểu cùng khách hàng và đối tác." : "From HPO suites in private homes to material supply for industrial projects — a selection of the work we do with customers and partners."}
      />
      <section className="pb-28">
        <div className="container-x grid gap-14 md:grid-cols-2 md:gap-10">
          {projects.map((p, n) => (
            <Reveal key={p.slug} delay={(n % 2) * 0.12} className={n % 2 ? "md:mt-32" : ""}>
              <ProjectCard project={p} locale={locale} label={label} tall={n % 3 === 0} />
            </Reveal>
          ))}
        </div>
      </section>
      <section className="py-24">
        <div className="container-x mb-14">
          <SectionHeader ghost="PARTNERS" eyebrow={vi ? "Đối tác" : "Our partners"} title={vi ? "Được tin chọn bởi các thương hiệu hàng đầu" : "Trusted by leading brands"} text={vi ? "Tên đối tác minh hoạ — sẽ thay bằng logo chính thức." : "Illustrative partner names — to be replaced with official logos."} />
        </div>
        <Marquee items={partners} />
        <div className="container-x mt-14">
          <Stagger className="grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-5">
            {partners.map((p) => (
              <RevealItem key={p} className="grid h-32 place-items-center border-b border-r border-line font-display text-[20px] tracking-[0.14em] text-silver/70 transition-colors duration-500 hover:bg-raised hover:text-gold">{p}</RevealItem>
            ))}
          </Stagger>
        </div>
      </section>
      <section className="spotlight-center py-32 md:py-44">
        <div className="container-x text-center">
          <span aria-hidden className="font-display text-[140px] leading-none text-gold/80">“</span>
          <SplitText text={tr(testimonial.quote, locale)} className="mx-auto -mt-10 max-w-4xl font-display text-[clamp(28px,3.6vw,48px)] italic leading-[1.3] text-ivory" />
          <Reveal delay={0.3}><p className="eyebrow mt-10">{testimonial.author} · {tr(testimonial.role, locale)}</p></Reveal>
        </div>
      </section>
      <CtaBlock eyebrow={vi ? "Trở thành đối tác" : "Become a partner"} title={vi ? "Cùng tạo nên tác động." : "Let’s create impact together."} text={vi ? "Chúng tôi chào đón nhà sản xuất, doanh nghiệp và nhà phân phối cùng chung cam kết về chất lượng." : "We welcome manufacturers, businesses and distributors who share our commitment to quality."} primary={vi ? "Trở thành đối tác" : "Become a partner"} />
    </>
  );
}
