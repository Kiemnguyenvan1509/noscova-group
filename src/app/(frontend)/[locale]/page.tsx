import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HeroSlider } from "@/components/sections/HeroSlider";
import { BusinessGrid } from "@/components/sections/BusinessGrid";
import { ProductRail } from "@/components/sections/ProductRail";
import { ReviewRail } from "@/components/sections/ReviewRail";
import { Accordion } from "@/components/sections/Accordion";
import { Marquee, NewsCard, ProjectCard } from "@/components/sections/Cards";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowLink, Button, CircleLink } from "@/components/ui/Button";
import { Counter } from "@/components/motion/Counter";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { ParallaxImage } from "@/components/motion/Parallax";
import { SplitText } from "@/components/motion/SplitText";
import { getBusinesses, getPages, getPartners, getPosts, getProducts, getProjects, getReviews, getServices, getSettings } from "@/lib/cms";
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
  const [pages, settings, businesses, products, services, projects, partners, posts, reviews] = await Promise.all([
    getPages(), getSettings(), getBusinesses(), getProducts(), getServices(), getProjects(), getPartners(), getPosts(), getReviews(),
  ]);
  const stats = settings.stats;
  const c = pages.home;

  return (
    <>
      <HeroSlider slides={settings.heroSlides} social={settings.social} />

      {/* ─── Brand statement + counters ─── */}
      <section className="spotlight-center relative overflow-hidden py-32 md:py-44">
        <div className="container-x">
          <SectionHeader
            align="center"
            large
            ghost="NOSCOVA"
            eyebrow={tr(c.intro.eyebrow, locale)}
            title={tr(c.intro.title, locale)}
            text={tr(c.intro.text, locale)}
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
              title={tr(c.businesses.title, locale)}
            />
            <Reveal delay={0.2}>
              <p className="copy max-w-sm text-[15px] leading-7 text-silver">
                {tr(c.businesses.text, locale)}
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
            <ParallaxImage src={c.story.image} alt={tr(c.story.title, locale)} className="aspect-[4/5] rounded-[28px] border border-line" sizes="(min-width:1024px) 50vw, 100vw" />
            <Reveal delay={0.2} className="absolute -bottom-10 -right-4 w-[62%] rounded-[20px] border border-line bg-raised/95 p-7 backdrop-blur md:-right-10">
              <p className="font-display text-[56px] leading-none text-gold"><Counter value={c.story.year} /></p>
              <p className="copy mt-3 text-[14px] leading-6 text-silver">{tr(c.story.yearText, locale)}</p>
            </Reveal>
          </div>
          <div>
            <SectionHeader
              ghost={vi ? "VỀ" : "ABOUT"}
              eyebrow={tr(c.story.eyebrow, locale)}
              title={tr(c.story.title, locale)}
              text={tr(c.story.text, locale)}
            />
            <Reveal delay={0.25} className="mt-10">
              <CircleLink href="/about-us">{t("common.learnMore")}</CircleLink>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── Products: scroll-driven horizontal rail ─── */}
      <ProductRail products={[...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)]} eyebrow={t("nav.products")} title={tr(c.products.title, locale)} />

      {/* ─── Light Apple-style feature ─── */}
      <section className="relative overflow-hidden bg-alabaster pt-28 text-ink md:pt-36">
        <div className="container-x text-center">
          <Reveal y={12}><p className="eyebrow !text-[#6E5F48]">{tr(c.feature.eyebrow, locale)}</p></Reveal>
          <SplitText text={tr(c.feature.title, locale)} className="mt-6 text-[clamp(46px,7.5vw,112px)] leading-[0.98] tracking-[-0.02em] text-ink" />
          <Reveal delay={0.2}>
            <p className="copy-center mx-auto mt-8 max-w-2xl text-[18px] font-light leading-8 text-ink/65">
              {tr(c.feature.text, locale)}
            </p>
          </Reveal>
          <Reveal delay={0.3} className="mt-10 flex flex-wrap items-center justify-center gap-6">
            <Button href="/our-businesses/hpo-machines" variant="dark">{tr(c.feature.button, locale)}</Button>
            <ArrowLink href={{ pathname: "/contact", query: { interest: "hpo-machines" } }} light>{tr(c.feature.link, locale)}</ArrowLink>
          </Reveal>
        </div>
        <Reveal y={80} className="relative mx-auto mt-10 aspect-[16/8] max-w-[1500px]">
          <Image src={c.feature.image} alt={tr(c.feature.eyebrow, locale)} fill sizes="100vw" className="object-cover object-center" />
        </Reveal>
      </section>

      {/* ─── Services accordion ─── */}
      <section className="relative py-28 md:py-40">
        <div className="container-x grid gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
          <div>
            <SectionHeader
              eyebrow={tr(c.services.eyebrow, locale)}
              title={tr(c.services.title, locale)}
              text={tr(c.services.text, locale)}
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
        <ParallaxImage src={c.vision.image} alt="" className="h-[80vh] min-h-[520px]" strength={14} />
        <div className="absolute inset-0 bg-gradient-to-r from-deep/90 via-deep/50 to-transparent" />
        <div className="container-x absolute inset-0 flex flex-col justify-center">
          <Reveal y={12}><p className="eyebrow mb-6">{tr(c.vision.eyebrow, locale)}</p></Reveal>
          <SplitText text={tr(c.vision.title, locale)} className="max-w-2xl text-[clamp(46px,7vw,100px)] leading-[0.98] text-ivory" />
          <Reveal delay={0.25}>
            <p className="copy mt-7 max-w-md text-[16px] leading-7 text-silver">
              {tr(c.vision.text, locale)}
            </p>
          </Reveal>
          <Reveal delay={0.35} className="mt-10"><CircleLink href="/about-us">{tr(c.vision.button, locale)}</CircleLink></Reveal>
        </div>
      </section>

      {/* ─── Projects ─── */}
      {projects.length > 0 && (
        <section className="relative py-28 md:py-40">
          <div className="container-x">
            <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionHeader ghost={vi ? "DỰ ÁN" : "PROJECTS"} eyebrow={t("nav.projects")} title={tr(c.projects.title, locale)} />
              <ArrowLink href="/projects-partners">{t("common.viewAll")}</ArrowLink>
            </div>
            <div className="grid gap-14 md:grid-cols-2 md:gap-10">
              {projects[0] && <Reveal><ProjectCard project={projects[0]} locale={locale} label={t("common.discover")} tall /></Reveal>}
              {projects[1] && <Reveal delay={0.15} className="md:mt-40"><ProjectCard project={projects[1]} locale={locale} label={t("common.discover")} tall /></Reveal>}
            </div>
          </div>
        </section>
      )}

      {/* ─── Partners marquee ─── */}
      {partners.length > 0 && (
        <section className="pb-28">
          <Reveal y={12}><p className="eyebrow mb-10 text-center">{tr(c.partners.title, locale)}</p></Reveal>
          <Marquee items={partners} />
        </section>
      )}

      {/* ─── News ─── */}
      {posts.length > 0 && (
        <section className="relative pb-28 md:pb-40">
          <div className="container-x">
            <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionHeader eyebrow={tr(c.news.eyebrow, locale)} title={tr(c.news.title, locale)} />
              <ArrowLink href="/news">{t("common.viewAll")}</ArrowLink>
            </div>
            <Stagger className="grid gap-12 md:grid-cols-3 md:gap-8">
              {posts.slice(0, 3).map((p) => (
                <RevealItem key={p.slug}><NewsCard post={p} locale={locale} readMore={t("common.readMore")} /></RevealItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {/* ─── Customer reviews ─── */}
      {reviews.length > 0 && <ReviewRail eyebrow={tr(c.reviews.eyebrow, locale)} title={tr(c.reviews.title, locale)} reviews={reviews} />}

      {/* ─── CTA ─── */}
      <CtaBlock
        eyebrow={tr(c.cta.eyebrow, locale)}
        title={tr(c.cta.title, locale)}
        text={tr(c.cta.text, locale)}
        primary={tr(c.cta.button, locale)}
        secondary={t("nav.businesses")}
      />
    </>
  );
}
