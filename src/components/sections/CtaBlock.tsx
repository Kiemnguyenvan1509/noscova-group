import { SplitText } from "@/components/motion/SplitText";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import type { ComponentProps } from "react";

type Href = ComponentProps<typeof Button>["href"];

export function CtaBlock({ eyebrow, title, text, primary, secondary, href = "/contact" }: { eyebrow: string; title: string; text: string; primary: string; secondary?: string; href?: Href }) {
  return (
    <section className="spotlight relative overflow-hidden border-t border-line py-36 md:py-48">
      <div aria-hidden className="animate-breathe absolute inset-0 spotlight-center" />
      <div className="container-x relative text-center">
        <Reveal y={12}><p className="eyebrow mb-7">{eyebrow}</p></Reveal>
        <SplitText text={title} className="mx-auto max-w-5xl text-[clamp(46px,7vw,104px)] leading-[0.98] tracking-[-0.01em] text-gold" />
        <Reveal delay={0.2}><p className="mx-auto mt-8 max-w-xl text-[17px] font-light leading-8 text-silver">{text}</p></Reveal>
        <Reveal delay={0.3} className="mt-11 flex flex-wrap justify-center gap-4">
          <Button href={href} arrow>{primary}</Button>
          {secondary && <Button href="/our-businesses" variant="outline">{secondary}</Button>}
        </Reveal>
      </div>
    </section>
  );
}
