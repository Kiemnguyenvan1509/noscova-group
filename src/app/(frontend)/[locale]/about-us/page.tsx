import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBlock } from "@/components/sections/CtaBlock";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ParallaxImage } from "@/components/motion/Parallax";
import { RevealItem, Stagger } from "@/components/motion/Reveal";
import { Counter } from "@/components/motion/Counter";
import { getAbout, getLeaders, getMilestones } from "@/lib/cms";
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
  const [about, leaders, milestones] = await Promise.all([getAbout(), getLeaders(), getMilestones()]);
  const { hero, story, vision, values, journey, team, cta } = about;
  return (
    <>
      <PageHero
        crumbs={[{ label: vi ? "Trang chủ" : "Home", href: "/" }, { label: vi ? "Về chúng tôi" : "About Us" }]}
        ghost={vi ? "VỀ" : "ABOUT"}
        eyebrow={tr(hero.eyebrow, locale)}
        title={tr(hero.title, locale)}
        text={tr(hero.text, locale)}
        image={hero.image}
      />

      <section className="py-28 md:py-40">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
          <ParallaxImage src={story.image} alt="" className="aspect-[4/5] rounded-[28px] border border-line" sizes="(min-width:1024px) 50vw, 100vw" />
          <div>
            <SectionHeader
              eyebrow={tr(story.eyebrow, locale)}
              title={tr(story.title, locale)}
              text={tr(story.text, locale)}
            />
            {story.stats.length > 0 && (
              <Stagger className="mt-12 grid grid-cols-2 gap-8 border-t border-line pt-10">
                {story.stats.map((x, n) => (
                  <RevealItem key={n}><Counter value={x.value} suffix={x.suffix} className="font-display text-[60px] leading-none text-gold" /><p className="mt-3 text-[13px] uppercase tracking-[0.18em] text-silver">{tr(x.label, locale)}</p></RevealItem>
                ))}
              </Stagger>
            )}
          </div>
        </div>
      </section>

      <section className="spotlight-center py-28 md:py-36">
        <div className="container-x">
          <SectionHeader align="center" ghost="VALUES" eyebrow={tr(vision.eyebrow, locale)} title={tr(vision.title, locale)} />
          <Stagger className="mt-20 grid gap-6 md:grid-cols-3">
            {values.map((v, n) => (
              <RevealItem key={n} className="group relative overflow-hidden rounded-[24px] border border-line bg-raised/70 p-10 transition-colors duration-700 hover:border-gold/40">
                <span aria-hidden className="outline-num absolute -right-2 -top-4 text-[150px] opacity-40 transition-opacity duration-700 group-hover:opacity-100">{v.n}</span>
                <span className="grid h-14 w-14 place-items-center rounded-full border border-gold/50 font-display text-[22px] text-gold">{v.n}</span>
                <h3 className="mt-8 text-[36px] text-ivory">{tr(v.title, locale)}</h3>
                <p className="mt-4 text-[15px] leading-7 text-silver xl:text-justify">{tr(v.text, locale)}</p>
              </RevealItem>
            ))}
          </Stagger>
        </div>
      </section>

      {milestones.length > 0 && (
        <section className="py-28 md:py-36">
          <div className="container-x">
            <SectionHeader eyebrow={tr(journey.eyebrow, locale)} title={tr(journey.title, locale)} />
            <Stagger className="mt-20 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
              {milestones.map((m, n) => (
                <RevealItem key={n} className="relative pr-8 pt-10">
                  <span className="absolute -top-[6px] left-0 h-[11px] w-[11px] rounded-full bg-gold shadow-[0_0_20px_4px_rgba(205,190,163,.35)]" />
                  <p className="font-display text-[56px] leading-none text-gold">{m.year}</p>
                  <p className="mt-4 max-w-[240px] text-[15px] leading-7 text-silver">{tr(m.text, locale)}</p>
                </RevealItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {leaders.length > 0 && (
        <section className="pb-28 md:pb-40">
          <div className="container-x">
            <SectionHeader eyebrow={tr(team.eyebrow, locale)} title={tr(team.title, locale)} text={tr(team.text, locale)} />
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
      )}

      <CtaBlock eyebrow={tr(cta.eyebrow, locale)} title={tr(cta.title, locale)} text={tr(cta.text, locale)} primary={tr(cta.button, locale)} />
    </>
  );
}
