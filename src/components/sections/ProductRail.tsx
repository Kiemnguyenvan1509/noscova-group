"use client";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useRef } from "react";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/content/types";
import { tr } from "@/lib/utils";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowLink } from "@/components/ui/Button";

/** Sticky section whose product track slides horizontally as you scroll (desktop). */
export function ProductRail({ eyebrow, title, products }: { eyebrow: string; title: string; products: Product[] }) {
  const locale = useLocale();
  const t = useTranslations("common");
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-58%"]);
  const progress = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  const cards = products.map((p, n) => (
    <Link key={p.slug} href={`/products-services/${p.slug}`} className="group relative block w-[78vw] shrink-0 snap-start sm:w-[420px]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] border border-line bg-raised">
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
      <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:overflow-hidden">
        <div className="container-x mb-12 flex flex-col justify-between gap-8 pt-28 md:flex-row md:items-end lg:pt-0">
          <SectionHeader eyebrow={eyebrow} title={title} />
          <ArrowLink href="/products-services">{t("viewAll")}</ArrowLink>
        </div>
        {/* desktop: scroll-driven track */}
        <div className="hidden lg:block">
          <motion.div style={reduce ? undefined : { x }} className="flex gap-6 pl-[max(60px,calc((100vw-1320px)/2+60px))]">
            {cards}
          </motion.div>
          <div className="container-x mt-12">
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
