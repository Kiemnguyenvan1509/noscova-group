"use client";
import Image from "next/image";
import { motion } from "motion/react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Business } from "@/content/types";
import { tr, cn, EASE } from "@/lib/utils";

/** Boxed grid with huge outlined numbers; the photo blooms in on hover. */
export function BusinessGrid({ businesses }: { businesses: Business[] }) {
  const locale = useLocale();
  const three = businesses.length % 3 === 0 && businesses.length % 2 !== 0;
  return (
    <div className={cn("grid border-l border-t border-line md:grid-cols-2", three && "lg:grid-cols-3")}>
      {businesses.map((b, n) => (
        <motion.div
          key={b.slug}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 0.9, ease: EASE, delay: (n % (three ? 3 : 2)) * 0.1 }}
          className={cn("border-b border-r border-line", three && n === businesses.length - 1 && "md:col-span-2 lg:col-span-1")}
        >
          <Link href={`/our-businesses/${b.slug}`} className="group relative flex min-h-[300px] flex-col justify-end overflow-hidden p-8 md:min-h-[360px] md:p-12">
            <Image src={b.image} alt="" fill sizes={three ? "(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" : "(min-width:768px) 50vw, 100vw"} className="scale-110 object-cover opacity-0 transition-all duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-100 group-hover:opacity-100" />
            <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/70 to-deep/20 opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
            <span aria-hidden className={cn("outline-num absolute right-6 top-4", three ? "text-[clamp(96px,8vw,130px)]" : "text-[clamp(110px,13vw,190px)]", "transition-all duration-700 group-hover:-translate-y-2 group-hover:[-webkit-text-stroke-color:rgba(205,190,163,.6)]")}>
              {b.index}
            </span>
            <div className="relative">
              <h3 className={cn("flex items-center gap-5 uppercase tracking-[0.04em] text-gold", three ? "text-[clamp(24px,2vw,30px)]" : "text-[clamp(26px,2.6vw,36px)]")}>
                {tr(b.title, locale)}
                <span className="relative flex h-px w-10 items-center bg-gold transition-all duration-500 group-hover:w-16">
                  <span className="absolute right-0 h-2 w-2 rotate-45 border-r border-t border-gold" />
                </span>
              </h3>
              <p className="mt-4 max-w-sm text-[15px] leading-7 text-silver transition-colors duration-500 group-hover:text-gold-light">{tr(b.short, locale)}</p>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
