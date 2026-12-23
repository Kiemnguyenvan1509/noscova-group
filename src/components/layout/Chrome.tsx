"use client";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useSpring, useMotionValueEvent } from "motion/react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { EASE } from "@/lib/utils";

/** Thin gold reading-progress line at the very top. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-px origin-left bg-gold/80" />;
}

/** Architectural vertical grid lines behind the content. */
export function GridLines() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div className="container-x grid h-full grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={`h-full border-l border-white/[0.035] ${i >= 4 ? "hidden lg:block" : ""} ${i === 5 ? "border-r" : ""}`} />
        ))}
      </div>
    </div>
  );
}

/** Boxed "UP" button with a progress fill. */
export function BackToTop() {
  const t = useTranslations("common");
  const { scrollY, scrollYProgress } = useScroll();
  const [show, setShow] = useState(false);
  const h = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > 700));
  const up = () => (window.__lenis ? window.__lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }));
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={up}
          aria-label={t("backToTop")}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="group fixed bottom-6 right-6 z-40 flex h-14 w-14 flex-col items-center justify-end overflow-hidden border border-gold/50 bg-base/60 pb-2 text-[10px] tracking-[0.2em] text-gold backdrop-blur-md transition-colors hover:border-gold"
        >
          <motion.span aria-hidden style={{ scaleY: h }} className="absolute inset-0 origin-bottom bg-gold/10" />
          <span className="absolute top-0 h-5 w-px bg-gold transition-transform duration-500 group-hover:-translate-y-1" />
          <span className="relative">{t("backToTop").toUpperCase()}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/** Welcome screen: logo and greeting on the spotlit wall, then the curtain lifts. */
export function Preloader() {
  const t = useTranslations("common");
  const [show, setShow] = useState(true);
  useEffect(() => {
    if (sessionStorage.getItem("nv-loaded") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShow(false);
      return;
    }
    sessionStorage.setItem("nv-loaded", "1");
    const id = setTimeout(() => setShow(false), 1900);
    return () => clearTimeout(id);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          aria-hidden
          className="nv-preloader spotlight fixed inset-0 z-[100] grid place-items-center bg-base"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="relative flex flex-col items-center gap-7">
            {/* Out of the flow, so the logo stays centred. nowrap is forced: .font-display sets text-wrap. */}
            <motion.div
              className="absolute bottom-full mb-9 whitespace-nowrap! font-display text-[clamp(19px,6vw,30px)] leading-snug text-ivory"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
            >
              {t("welcome")}
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 14, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.1, ease: EASE }}>
              <Image src="/images/logo.png" alt="" width={260} height={75} priority className="h-auto w-[220px] sm:w-[260px]" />
            </motion.div>
            <div className="h-px w-40 overflow-hidden bg-line">
              <motion.div className="h-full bg-gold" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.5, ease: EASE }} style={{ originX: 0 }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
