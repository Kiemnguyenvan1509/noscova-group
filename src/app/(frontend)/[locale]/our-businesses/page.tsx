import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBlock } from "@/components/sections/CtaBlock";
import { ParallaxImage } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { ArrowLink } from "@/components/ui/Button";
import { getBusinesses, getPages } from "@/lib/cms";
import { tr, cn } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const vi = locale === "vi";
  return pageMeta(locale, "/our-businesses", vi ? "Lĩnh vực kinh doanh" : "Our Businesses", vi ? "Ba lĩnh vực của NOSCOVA GROUP: máy oxy cao áp HPO, vật liệu thép & kim loại, peptide & skin booster." : "NOSCOVA GROUP’s three businesses: HPO hyperbaric oxygen machines, steel materials, and peptides & skin boosters.");
}

export default async function BusinessesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const vi = locale === "vi";
  const [businesses, { businesses: c }] = await Promise.all([getBusinesses(), getPages()]);
  return (
    <>
      <PageHero
        crumbs={[{ label: vi ? "Trang chủ" : "Home", href: "/" }, { label: vi ? "Lĩnh vực" : "Our Businesses" }]}
        ghost={vi ? "LĨNH VỰC" : "SECTORS"}
        eyebrow={tr(c.hero.eyebrow, locale)}
        title={tr(c.hero.title, locale)}
        text={tr(c.hero.text, locale)}
      />
      {businesses.map((b, i) => (
        <section key={b.slug} className="py-16 md:py-24">
          <div className={cn("container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-24")}>
            <ParallaxImage src={b.image} alt={tr(b.title, locale)} className={cn("aspect-[5/4] rounded-[28px] border border-line", i % 2 && "lg:order-2")} sizes="(min-width:1024px) 50vw, 100vw" />
            <div className="relative">
              <span aria-hidden className="outline-num block text-[clamp(110px,14vw,200px)]">{b.index}</span>
              <SplitText text={tr(b.title, locale)} className="-mt-6 text-[clamp(38px,4.6vw,60px)] leading-[1.05] text-ivory" />
              <Reveal delay={0.15}><p className="copy mt-6 max-w-lg text-[17px] font-light leading-8 text-silver">{tr(b.description, locale)}</p></Reveal>
              <Reveal delay={0.25}>
                <ul className="mt-8 space-y-4">
                  {b.capabilities.map((c, n) => (
                    <li key={n} className="copy flex items-center gap-4 text-[15px] text-ivory"><span className="h-px w-6 shrink-0 bg-gold" />{tr(c, locale)}</li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.35} className="mt-10"><ArrowLink href={`/our-businesses/${b.slug}`}>{vi ? "Khám phá" : "Explore"}</ArrowLink></Reveal>
            </div>
          </div>
        </section>
      ))}
      <CtaBlock eyebrow={tr(c.cta.eyebrow, locale)} title={tr(c.cta.title, locale)} text={tr(c.cta.text, locale)} primary={tr(c.cta.button, locale)} />
    </>
  );
}
