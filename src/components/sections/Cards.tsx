import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Partner, Post, Project } from "@/content/types";
import { formatDate, tr } from "@/lib/utils";

export function NewsCard({ post, locale, readMore }: { post: Post; locale: string; readMore: string }) {
  return (
    <Link href={`/news/${post.slug}`} className="group block">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] border border-line">
        <Image src={post.image} alt="" fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
      </div>
      <p className="eyebrow mt-6">
        {tr(post.category, locale)} <span className="mx-2">·</span> {formatDate(post.date, locale)}
      </p>
      <h3 className="mt-3 text-[24px] leading-[1.25] text-ivory transition-colors duration-300 group-hover:text-gold-light">{tr(post.title, locale)}</h3>
      <p className="mt-3 line-clamp-2 text-[15px] leading-7 text-silver">{tr(post.excerpt, locale)}</p>
      <span className="mt-5 inline-flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.2em] text-gold">
        {readMore}
        <span className="h-px w-6 bg-gold transition-all duration-500 group-hover:w-10" />
      </span>
    </Link>
  );
}

/** Offset caption card overlapping the image (architectural reference style). */
export function ProjectCard({ project, locale, label, tall = false }: { project: Project; locale: string; label: string; tall?: boolean }) {
  return (
    <Link href="/projects-partners" className="group relative block">
      <div className={`relative overflow-hidden rounded-[24px] ${tall ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
        <Image src={project.image} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
        <div className="absolute inset-0 bg-deep/20 transition-colors duration-700 group-hover:bg-deep/0" />
      </div>
      <div className="relative -mt-20 ml-6 mr-10 rounded-[18px] border border-line bg-raised/95 p-7 backdrop-blur-md transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 md:ml-10">
        <p className="eyebrow">{tr(project.category, locale)} · {project.year}</p>
        <h3 className="mt-3 text-[24px] leading-[1.25] text-ivory">{tr(project.title, locale)}</h3>
        {tr(project.excerpt, locale) && <p className="mt-3 text-[15px] leading-7 text-silver">{tr(project.excerpt, locale)}</p>}
        <span className="mt-5 inline-flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.2em] text-gold">
          {label}
          <span className="h-px w-6 bg-gold transition-all duration-500 group-hover:w-10" />
        </span>
      </div>
    </Link>
  );
}

/** Partner logo (or the name while there is no logo), linked to the partner's website when known. */
export function PartnerMark({ partner: p, className }: { partner: Partner; className?: string }) {
  const mark = p.logo ? (
    // eslint-disable-next-line @next/next/no-img-element -- logos can be SVG, which next/image does not serve
    <img src={p.logo} alt={p.name} loading="lazy" className="h-10 w-auto max-w-[160px] object-contain" />
  ) : p.name;
  return p.website ? <a href={p.website} target="_blank" rel="noreferrer" className={className}>{mark}</a> : <span className={className}>{mark}</span>;
}

export function Marquee({ items }: { items: Partner[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-line py-10 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div className="animate-marquee flex w-max items-center gap-20 hover:[animation-play-state:paused]">
        {row.map((p, n) => (
          <PartnerMark key={n} partner={p} className="font-display text-[28px] tracking-[0.14em] text-silver/60 transition-colors hover:text-gold-light" />
        ))}
      </div>
    </div>
  );
}
