"use client";
import Image from "next/image";
import { motion, useMotionValue, useScroll, useTransform, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/content/types";
import { cn, tr } from "@/lib/utils";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowLink } from "@/components/ui/Button";

/** Sticky section whose product track slides horizontally as you scroll (desktop).
    The cards take the height left under the menu and the heading, so nothing is cut off on short or zoomed-in screens. */
export function ProductRail({ eyebrow, title, products }: { eyebrow: string; title: string; products: Product[] }) {
  const locale = useLocale();
  const t = useTranslations("common");
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // slide exactly far enough to show the last card, however many products there are
  const track = useRef<HTMLDivElement>(null);
  const distance = useMotionValue(0);
  const x = useTransform(() => -scrollYProgress.get() * distance.get());
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const last = el.lastElementChild as HTMLElement | null;
      distance.set(last ? Math.max(0, last.offsetLeft + last.offsetWidth + 60 - el.clientWidth) : 0);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [distance, products.length]);
  const progress = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  const cards = products.map((p, n) => (
    <Link key={p.slug} href={`/products-services/${p.slug}`} className="group relative block w-[78vw] shrink-0 snap-start sm:w-[420px] lg:h-full">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] lg:aspect-auto lg:h-full border border-line bg-raised">
        <Image src={p.image} alt={p.name} fill sizes="420px" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-transparent to-transparent" />
        <span className="absolute left-6 top-6 font-display text-[15px] text-gold">0{n + 1}</span>
        <div className="absolute inset-x-6 bottom-6">
          <p className="eyebrow">{tr(p.category, locale)}</p>
          <h3 className="mt-3 text-[28px] leading-tight text-ivory">{p.name}</h3>
          <p className="copy mt-2 line-clamp-2 text-[14px] leading-6 text-silver">{tr(p.short, locale)}</p>
        </div>
      </div>
    </Link>
  ));

  return (
    <section ref={ref} className="relative lg:h-[300vh]">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:min-h-[500px] lg:flex-col lg:justify-center lg:overflow-hidden lg:pb-6 lg:pt-[calc(var(--header-h)+16px)]">
        <div className="container-x mb-12 flex flex-col justify-between gap-8 pt-28 md:flex-row md:items-end lg:mb-[min(48px,4svh)] lg:shrink-0 lg:pt-0 lg:[&_h2]:text-[clamp(38px,min(5.2vw,8svh),68px)]">
          <SectionHeader eyebrow={eyebrow} title={title} />
          <ArrowLink href="/products-services">{t("viewAll")}</ArrowLink>
        </div>
        {/* desktop: scroll-driven track */}
        <div className="hidden lg:flex lg:max-h-[574px] lg:min-h-0 lg:flex-1 lg:flex-col">
          <motion.div ref={track} style={reduce ? undefined : { x }} className={cn("relative flex min-h-0 flex-1 gap-6 pl-[max(60px,calc((100vw-1320px)/2+60px))]", reduce && "overflow-x-auto")}>
            {cards}
          </motion.div>
          <div className="container-x mt-[min(48px,4svh)] w-full shrink-0">
            <div className="h-px w-full bg-line">
              <motion.div className="h-px bg-gold" style={{ width: progress }} />
            </div>
          </div>
        </div>
        {/* mobile/tablet: native snap scroll */}
        <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-24 [scrollbar-width:none] lg:hidden">{cards}</div>
      </div>
    </section>
  );
}
