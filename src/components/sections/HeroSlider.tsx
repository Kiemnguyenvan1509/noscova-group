"use client";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Settings } from "@/content/types";
import { tr, EASE, cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

const DURATION = 7000;

export function HeroSlider({ slides: heroSlides, social }: { slides: Settings["heroSlides"]; social: Settings["social"] }) {
  const locale = useLocale();
  const t = useTranslations();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const go = useCallback((n: number) => setI((n + heroSlides.length) % heroSlides.length), [heroSlides.length]);

  useEffect(() => {
    if (paused || reduce) return;
    const id = setTimeout(() => go(i + 1), DURATION);
    return () => clearTimeout(id);
  }, [i, paused, reduce, go]);

  const slide = heroSlides[i] ?? heroSlides[0];
  if (!slide) return null;
  const isBrand = slide.hasLogo; // the photo shows the logo itself — keep the centre clear
  const Title = i === 0 ? motion.h1 : motion.h2;

  return (
    <section
      ref={ref}
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-base"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <motion.div style={reduce ? undefined : { y }} className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.image}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.4, ease: EASE }, scale: { duration: DURATION / 1000 + 1.4, ease: "linear" } }}
          >
            <Image src={slide.image} alt="" fill priority={i === 0} sizes="100vw" className={cn("object-cover", isBrand && "hidden md:block")} />
            {isBrand && (
              // Mobile: show the whole logo wall (never crop the logo)
              <div className="absolute inset-x-[-12%] top-[16%] aspect-[1.56] md:hidden">
                <Image src={slide.image} alt="" fill priority sizes="130vw" className="object-cover" />
                <div className="absolute inset-0 bg-[radial-gradient(closest-side,transparent_60%,var(--color-base))]" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        <div className={cn("absolute inset-0 transition-opacity duration-1000", isBrand ? "bg-gradient-to-b from-base/30 via-transparent to-base" : "bg-gradient-to-r from-deep/90 via-deep/50 to-deep/10")} />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-base to-transparent" />
      </motion.div>

      <motion.div style={reduce ? undefined : { opacity: fade }} className="container-x relative z-10 flex h-full flex-col justify-end pb-28 md:pb-32">
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            className={cn(isBrand ? "mx-auto text-center" : "max-w-3xl")}
            initial="hidden"
            animate="show"
            exit="exit"
            variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.35 } }, exit: { opacity: 0, y: -10, transition: { duration: 0.4 } } }}
          >
            {!isBrand && (
              <motion.p variants={item} className="eyebrow mb-6 flex items-center gap-4">
                <span className="h-px w-8 bg-gold-muted" />
                {tr(slide.eyebrow, locale)}
              </motion.p>
            )}
            {isBrand ? (
              <Title variants={item} className="font-display text-[clamp(26px,3vw,38px)] italic leading-tight text-ivory/95 [text-shadow:0_6px_18px_rgba(0,0,0,.5)]">
                {tr(slide.title, locale)}
              </Title>
            ) : (
              <Title variants={item} className="text-[clamp(44px,min(7vw,11.5svh),104px)] uppercase leading-[0.95] tracking-[0.02em] text-ivory">
                {tr(slide.title, locale)}
              </Title>
            )}
            {!isBrand && (
              <motion.p variants={item} className="mt-6 max-w-xl text-[16px] font-light leading-7 text-silver">
                {tr(slide.text, locale)}
              </motion.p>
            )}
            <motion.div variants={item} className={cn("mt-9 grid w-fit gap-4 sm:grid-cols-2", isBrand && "mx-auto")}>
              <Button href="/about-us" arrow>{t("common.discover")} Noscova</Button>
              <Button href="/our-businesses" variant="outline">{t("nav.businesses")}</Button>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Bottom bar: progress lines, counter, socials */}
      <div className="container-x absolute inset-x-0 bottom-8 z-20 flex items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <span className="font-display text-[15px] text-gold">0{i + 1}</span>
          <div className="flex gap-2">
            {heroSlides.map((_, n) => (
              <button key={n} type="button" onClick={() => go(n)} aria-label={`Slide ${n + 1}`} className="group relative h-6 w-12 sm:w-16">
                <span className="absolute inset-x-0 top-1/2 h-px bg-ivory/20" />
                {n === i && (
                  <motion.span
                    key={`${i}-${paused}`}
                    className="absolute left-0 top-1/2 h-px bg-gold"
                    initial={{ width: "0%" }}
                    animate={{ width: paused || reduce ? "100%" : "100%" }}
                    transition={{ duration: paused || reduce ? 0.3 : DURATION / 1000, ease: "linear" }}
                  />
                )}
              </button>
            ))}
          </div>
          <span className="font-display text-[15px] text-silver">0{heroSlides.length}</span>
        </div>
        <div className="hidden items-center gap-3 text-[11px] font-medium tracking-[0.24em] text-ivory sm:flex">
          {social.map((s, n) => (
            <span key={s.label} className="flex items-center gap-3">
              {n > 0 && <span className="h-px w-6 bg-ivory/40" />}
              <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.name} className="transition-colors hover:text-gold-light">{s.label}</a>
            </span>
          ))}
        </div>
      </div>

      <div aria-hidden className="absolute bottom-0 left-1/2 hidden h-16 w-px -translate-x-1/2 overflow-hidden bg-ivory/10 md:block">
        <span className="animate-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-gold" />
      </div>
    </section>
  );
}

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } },
};
