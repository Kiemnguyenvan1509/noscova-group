import { SplitText } from "@/components/motion/SplitText";
import { Reveal } from "@/components/motion/Reveal";
import { Drift } from "@/components/motion/Parallax";
import { cn } from "@/lib/utils";

export function SectionHeader({
  eyebrow, title, text, ghost, align = "left", className, light = false, large = false, as = "h2",
}: { eyebrow?: string; title?: string; text?: string; ghost?: string; align?: "left" | "center"; className?: string; light?: boolean; /** bigger eyebrow */ large?: boolean; as?: "h1" | "h2" }) {
  const center = align === "center";
  return (
    <div className={cn("relative", center && "text-center", className)}>
      {ghost && (
        <Drift className={cn("pointer-events-none absolute -top-[0.35em] z-0 select-none", center ? "left-1/2 -translate-x-1/2" : "-left-2")} distance={80}>
          <span aria-hidden className="ghost-text block text-[clamp(90px,16vw,240px)]">{ghost}</span>
        </Drift>
      )}
      <div className="relative z-10">
        {eyebrow && (
          <Reveal y={12}>
            <p {...(!title && { role: "heading", "aria-level": as === "h1" ? 1 : 2 })} className={cn("eyebrow flex items-center gap-4", title && "mb-6", center && "justify-center", large && "text-[18px]")}>
              <span className={cn("h-px bg-gold-muted", large ? "w-12" : "w-8")} />
              {eyebrow}
            </p>
          </Reveal>
        )}
        {title && <SplitText as={as} text={title} className={cn("text-[clamp(38px,5.2vw,68px)] leading-[1.04] tracking-[-0.01em]", light ? "text-ink" : "text-ivory", center && "mx-auto max-w-4xl")} />}
        {text && (
          <Reveal delay={0.15}>
            <p className={cn("mt-7 max-w-xl text-[17px] font-light leading-[1.8]", light ? "text-ink/70" : "text-silver", center ? "copy-center mx-auto" : "copy")}>{text}</p>
          </Reveal>
        )}
      </div>
    </div>
  );
}
