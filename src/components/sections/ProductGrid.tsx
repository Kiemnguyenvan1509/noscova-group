"use client";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Business, Product } from "@/content/types";
import { tr, cn, EASE } from "@/lib/utils";

/** Filter pills + animated product grid (layout animation on filter change). */
export function ProductGrid({ products, businesses }: { products: Product[]; businesses: Business[] }) {
  const locale = useLocale();
  const t = useTranslations();
  const [active, setActive] = useState("all");
  const list = active === "all" ? products : products.filter((p) => p.business === active);
  const filters = [{ slug: "all", label: t("products.all") }, ...businesses.map((b) => ({ slug: b.slug, label: tr(b.title, locale) }))];
  return (
    <div>
      <div role="tablist" className="mb-14 grid grid-cols-2 gap-3 md:flex md:flex-wrap md:justify-center">
        {filters.map((f) => (
          <button
            key={f.slug}
            role="tab"
            aria-selected={active === f.slug}
            onClick={() => setActive(f.slug)}
            className={cn("relative min-h-11 rounded-full border px-3 leading-tight md:min-w-[212px] md:px-6 text-[13px] tracking-wide transition-colors duration-500", active === f.slug ? "border-gold text-ink" : "border-line text-silver hover:border-gold/50 hover:text-ivory")}
          >
            {active === f.slug && <motion.span layoutId="pill" className="absolute inset-0 rounded-full bg-gold" transition={{ duration: 0.6, ease: EASE }} />}
            <span className="relative">{f.label}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.div key={p.slug} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.6, ease: EASE }}>
              <Link href={`/products-services/${p.slug}`} className="group block h-full overflow-hidden rounded-[24px] border border-line bg-raised transition-colors duration-500 hover:border-gold/40">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={p.image} alt={p.name} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
                </div>
                <div className="p-7">
                  <p className="eyebrow">{tr(p.category, locale)}</p>
                  <h3 className="mt-3 text-[26px] leading-tight text-ivory transition-colors group-hover:text-gold">{p.name}</h3>
                  <p className="copy mt-3 text-[15px] leading-7 text-silver">{tr(p.short, locale)}</p>
                  <span className="mt-6 inline-flex items-center gap-3 whitespace-nowrap text-[12px] font-medium uppercase tracking-[0.2em] text-gold">
                    {t("common.requestInfo")}<span className="h-px w-6 bg-gold transition-all duration-500 group-hover:w-10" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
