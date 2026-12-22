"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { EASE, cn } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";

export function Accordion({ items }: { items: { title: string; text: string; icon?: IconName }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="border-t border-line">
      {items.map((it, n) => {
        const active = open === n;
        return (
          <div key={it.title} className="border-b border-line">
            <button
              type="button"
              onClick={() => setOpen(active ? -1 : n)}
              aria-expanded={active}
              className="group flex w-full items-center justify-between gap-6 py-7 text-left"
            >
              <span className="flex items-center gap-5">
                {it.icon && <Icon name={it.icon} size={22} className="text-gold" />}
                <span className={cn("text-[13px] font-medium uppercase tracking-[0.24em] transition-colors", active ? "text-gold" : "text-ivory group-hover:text-gold")}>{it.title}</span>
              </span>
              <span className="relative grid h-6 w-6 place-items-center text-gold">
                <span className="absolute h-px w-4 bg-current" />
                <span className={cn("absolute h-4 w-px bg-current transition-transform duration-500", active && "rotate-90 scale-y-0")} />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {active && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="max-w-lg pb-8 text-[15px] leading-7 text-silver">{it.text}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
