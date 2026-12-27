"use client";
import { motion, useReducedMotion } from "motion/react";
import { EASE, cn } from "@/lib/utils";

type Props = {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  delay?: number;
  /** animate when in view (default) or immediately on mount */
  trigger?: "view" | "mount";
};

/** Word-by-word masked rise — reserved for short headlines. The mask is padded so accents and descenders are never cut. */
export function SplitText({ text, className, as = "h2", delay = 0, trigger = "view" }: Props) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  const lines = text.split("\n");
  const anim = trigger === "view" ? { whileInView: "show", viewport: { once: true, margin: "0px 0px -10% 0px" } } : { animate: "show" };
  return (
    <Comp
      className={cn(className)}
      aria-label={text.replace(/\n/g, " ")}
      initial={reduce ? "show" : "hidden"}
      {...anim}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: delay } } }}
    >
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(" ").map((word, wi) => {
            return (
              <span key={wi} className="-mx-[0.08em] -mb-[0.14em] -mt-[0.12em] inline-block overflow-hidden px-[0.08em] pb-[0.22em] pt-[0.12em] align-bottom">
                <motion.span
                  className="inline-block will-change-transform"
                  variants={{ hidden: { y: "140%" }, show: { y: "0%", transition: { duration: 1, ease: EASE } } }}
                >
                  {word}
                  {wi < line.split(" ").length - 1 ? "\u00a0" : ""}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </Comp>
  );
}
