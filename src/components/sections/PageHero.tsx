import Image from "next/image";
import { SplitText } from "@/components/motion/SplitText";
import { Reveal } from "@/components/motion/Reveal";
import { Link } from "@/i18n/navigation";

/** Inner-page hero: spotlit navy wall, ghost word, split headline, optional image band. */
export function PageHero({ eyebrow, title, text, ghost, image, crumbs }: { eyebrow: string; title: string; text?: string; ghost?: string; image?: string; crumbs: { label: string; href?: string }[] }) {
  return (
    <section className="spotlight relative overflow-hidden pt-[calc(var(--header-h)+80px)]">
      {ghost && <div aria-hidden className="ghost-text absolute left-1/2 top-[18%] -translate-x-1/2 text-[clamp(110px,20vw,300px)]">{ghost}</div>}
      <div className="container-x relative pb-20 text-center">
        <Reveal y={10}>
          <nav aria-label="Breadcrumb" className="mb-8 flex justify-center gap-3 text-[12px] uppercase tracking-[0.2em] text-silver">
            {crumbs.map((c, n) => (
              <span key={n} className="flex items-center gap-3">
                {n > 0 && <span className="h-px w-5 bg-gold-muted" />}
                {c.href ? <Link href={c.href} className="hover:text-gold">{c.label}</Link> : <span className="text-gold">{c.label}</span>}
              </span>
            ))}
          </nav>
        </Reveal>
        <Reveal y={10} delay={0.05}><p className="eyebrow mb-6">{eyebrow}</p></Reveal>
        <SplitText as="h1" trigger="mount" delay={0.2} text={title} className="mx-auto max-w-5xl text-[clamp(44px,7vw,96px)] leading-[1] tracking-[-0.01em] text-ivory" />
        {text && (
          <Reveal delay={0.5}>
            <p className="copy-center mx-auto mt-8 max-w-2xl text-[17px] font-light leading-8 text-silver">{text}</p>
          </Reveal>
        )}
      </div>
      {image && (
        <Reveal y={40} delay={0.3} className="container-x">
          <div className="relative aspect-[21/9] overflow-hidden rounded-[28px] border border-line">
            <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-base/60 to-transparent" />
          </div>
        </Reveal>
      )}
    </section>
  );
}
