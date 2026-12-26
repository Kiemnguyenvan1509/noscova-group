"use client";
import { AnimatePresence, motion, useScroll, useSpring, useMotionValueEvent } from "motion/react";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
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

/** Welcome screen: the greeting appears word by word, a gold light sweeps across it, then the curtain lifts. */
export function Preloader() {
  const t = useTranslations("common");
  const [show, setShow] = useState(true);
  const skip = useRef<boolean | null>(null);
  useEffect(() => {
    // Decided once: in development React runs effects twice, and the second run would see the flag set by the first.
    skip.current ??= !!sessionStorage.getItem("nv-loaded") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!skip.current) sessionStorage.setItem("nv-loaded", "1");
    const id = setTimeout(() => setShow(false), skip.current ? 0 : 3500);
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
          {/* nowrap is forced: .font-display sets text-wrap. */}
          <div className="whitespace-nowrap! font-display text-[clamp(16px,5.4vw,44px)] leading-snug text-ivory">
            {t("welcome").split(" ").map((word, i, all) => (
              <Fragment key={i}>
                {i > 0 && " "}
                <span className="nv-word" style={{ "--at": i / Math.max(1, all.length - 1) } as CSSProperties}>{word}</span>
              </Fragment>
            ))}
            <span className="nv-rule" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
