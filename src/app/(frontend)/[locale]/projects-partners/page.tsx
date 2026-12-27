import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBlock } from "@/components/sections/CtaBlock";
import { Marquee, PartnerMark, ProjectCard } from "@/components/sections/Cards";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { getPages, getPartners, getProjects, getSettings } from "@/lib/cms";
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
  const t = await getTranslations("nav");
  const vi = locale === "vi";
  const label = vi ? "Khám phá" : "Discover";
  const [{ projects: c }, partners, projects, settings] = await Promise.all([getPages(), getPartners(), getProjects(), getSettings()]);
  const testimonial = settings.testimonial;
  return (
    <>
      <PageHero
        crumbs={[{ label: vi ? "Trang chủ" : "Home", href: "/" }, { label: vi ? "Dự án & Đối tác" : "Projects & Partners" }]}
        ghost={vi ? "DỰ ÁN" : "PROJECTS"}
        eyebrow={tr(c.hero.eyebrow, locale)}
        title={tr(c.hero.title, locale)}
        text={tr(c.hero.text, locale)}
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
      {partners.length > 0 && (
        <section className="py-24">
          <div className="container-x mb-14">
            <SectionHeader ghost="PARTNERS" eyebrow={tr(c.partners.eyebrow, locale)} title={tr(c.partners.title, locale)} text={tr(c.partners.text, locale)} />
          </div>
          <Marquee items={partners} />
          <div className="container-x mt-14">
            <Stagger className="grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-5">
              {partners.map((p, n) => (
                <RevealItem key={n} className="grid h-32 place-items-center border-b border-r border-line font-display text-[20px] tracking-[0.14em] text-silver/70 transition-colors duration-500 hover:bg-raised hover:text-gold"><PartnerMark partner={p} className="grid size-full place-items-center px-4 text-center" /></RevealItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}
      {tr(testimonial.quote, locale) && (
        <section className="spotlight-center py-32 md:py-44">
          <div className="container-x text-center">
            <span aria-hidden className="font-display text-[140px] leading-none text-gold/80">“</span>
            <SplitText text={tr(testimonial.quote, locale)} className="mx-auto -mt-10 max-w-4xl font-display text-[clamp(28px,3.6vw,48px)] italic leading-[1.3] text-ivory" />
            <Reveal delay={0.3}><p className="eyebrow mt-10">{[testimonial.author, tr(testimonial.role, locale)].filter(Boolean).join(" · ")}</p></Reveal>
          </div>
        </section>
      )}
      <CtaBlock eyebrow={tr(c.cta.eyebrow, locale)} title={tr(c.cta.title, locale)} text={tr(c.cta.text, locale)} primary={tr(c.cta.button, locale)} secondary={t("contactUs")} secondaryHref="/contact" />
    </>
  );
}
