"use client";
import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

export function Counter({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const digits = String(value).split(".")[1]?.length ?? 0;
  const [n, setN] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, value, { duration: 2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Number(v.toFixed(digits))) });
    return () => c.stop();
  }, [inView, value, reduce, digits]);
  return (
    <span ref={ref} className={className}>
      {n.toFixed(digits)}
      {suffix}
    </span>
  );
}
