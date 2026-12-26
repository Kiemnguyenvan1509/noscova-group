"use client";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";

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
