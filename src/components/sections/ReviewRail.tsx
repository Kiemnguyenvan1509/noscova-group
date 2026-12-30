"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Review } from "@/content/types";
import { cn, tr } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Customer reviews in one row of equal columns: drag with the mouse, swipe, or use the arrows. */
export function ReviewRail({ eyebrow, title, reviews }: { eyebrow: string; title: string; reviews: Review[] }) {
  const t = useTranslations("reviews");
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const next = { start: el.scrollLeft < 4, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 4 };
      setEdge((p) => (p.start === next.start && p.end === next.end ? p : next));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const watch = new ResizeObserver(update);
    watch.observe(el);
    return () => { el.removeEventListener("scroll", update); watch.disconnect(); };
  }, [reviews.length]);

  const step = () => {
    const [a, b] = Array.from(track.current?.children ?? []) as HTMLElement[];
    return b ? b.offsetLeft - a.offsetLeft : a?.offsetWidth ?? 0;
  };
  const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;
  const go = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * step(), behavior: smooth() });

  // touch and trackpad scroll natively; only the mouse needs help to drag
  const onDown = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !track.current) return;
    drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current, el = track.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    el.scrollLeft = d.left - dx;
  };
  const onUp = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current, el = track.current;
    if (!d || !el) return;
    if (!d.moved) { drag.current = null; return; }
    // settle on a column, one further in the direction of the drag
    const w = step(), dx = e.clientX - d.x;
    if (w) el.scrollTo({ left: (dx < 0 ? Math.ceil(el.scrollLeft / w - 0.12) : Math.floor(el.scrollLeft / w + 0.12)) * w, behavior: smooth() });
    setTimeout(() => { drag.current = null; setDragging(false); }, 350); // after the click event and the settling
  };

  const arrow = "grid h-12 w-12 place-items-center rounded-full border border-gold/60 text-gold transition-colors duration-300 hover:bg-gold hover:text-ink disabled:pointer-events-none disabled:opacity-30";
  return (
    <section className="relative pb-28 md:pb-40">
      <div className="container-x">
        <div className={cn("flex justify-between gap-8", title ? "mb-12 flex-col md:mb-16 md:flex-row md:items-end" : "mb-8 items-center md:mb-10")}>
          {(eyebrow || title) && <SectionHeader eyebrow={eyebrow} title={title} />}
          {!(edge.start && edge.end) && (
            <div className={cn("flex shrink-0 gap-3", !title && "ml-auto")}>
              <button type="button" className={arrow} onClick={() => go(-1)} disabled={edge.start} aria-label={t("prev")}><Icon name="arrow" size={18} className="rotate-180" /></button>
              <button type="button" className={arrow} onClick={() => go(1)} disabled={edge.end} aria-label={t("next")}><Icon name="arrow" size={18} /></button>
            </div>
          )}
        </div>
        <ul
          ref={track}
          tabIndex={0}
          aria-label={title || eyebrow || t("list")}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={() => { if (drag.current && !drag.current.moved) drag.current = null; }}
          onDragStart={(e) => e.preventDefault()}
          onClickCapture={(e) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); } }}
          className={cn(
            "no-scrollbar relative -mx-5 flex gap-5 overflow-x-auto overscroll-x-contain px-5 outline-none focus-visible:ring-2 focus-visible:ring-gold md:mx-0 md:gap-6 md:px-0",
            dragging ? "cursor-grabbing select-none" : "snap-x snap-mandatory scroll-px-5 md:scroll-px-0",
            !dragging && !(edge.start && edge.end) && "[@media(hover:hover)]:cursor-grab [@media(hover:hover)]:select-none",
          )}
        >
          {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
        </ul>
      </div>
    </section>
  );
}

function ReviewCard({ review: r }: { review: Review }) {
  const t = useTranslations("reviews");
  const locale = useLocale();
  const quote = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);

  useEffect(() => {
    const el = quote.current;
    if (!el || open) return;
    const measure = () => setLong(el.scrollHeight > el.clientHeight + 2);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [open, locale]);

  const tag = "inline-flex min-h-8 items-center rounded-full border border-line px-3.5 text-[12px] tracking-[0.04em] text-silver";
  const role = tr(r.role, locale);
  return (
    <li className="flex w-[84%] shrink-0 snap-start flex-col rounded-[24px] border border-line bg-raised p-7 md:w-[calc((100%-24px)/2)] md:p-8 lg:w-[calc((100%-48px)/3)]">
      {(r.product || r.rating) && <div className="mb-6 flex min-h-8 flex-wrap items-center justify-between gap-3">
        {r.product && (r.product.slug
          ? <Link href={`/products-services/${r.product.slug}`} draggable={false} className={cn(tag, "transition-colors duration-300 hover:border-gold/60 hover:text-gold")}>{r.product.name}</Link>
          : <span className={tag}>{r.product.name}</span>)}
        {r.rating && (
          <span role="img" aria-label={t("rating", { n: r.rating })} className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <svg key={n} viewBox="0 0 24 24" className={cn("h-4 w-4", n <= r.rating! ? "fill-gold" : "fill-line")} aria-hidden><path d="m12 2.5 2.95 5.98 6.6.96-4.78 4.65 1.13 6.57L12 17.56l-5.9 3.1 1.13-6.57L2.45 9.44l6.6-.96z" /></svg>
            ))}
          </span>
        )}
      </div>}
      <blockquote className="flex-1">
        <p ref={quote} className={cn("copy whitespace-pre-line text-[16px] font-light leading-[1.8] text-ivory/90", !open && "line-clamp-6")}>{tr(r.quote, locale)}</p>
        {long && (
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-2 min-h-11 text-[14px] text-gold underline-offset-4 hover:underline">
            {open ? t("less") : t("more")}
          </button>
        )}
      </blockquote>
      <div className="mt-6 flex items-center gap-4 border-t border-line pt-6">
        {r.photo
          ? <Image src={r.photo} alt="" width={96} height={96} draggable={false} className="h-12 w-12 shrink-0 rounded-full object-cover" />
          : <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/50 font-display text-[20px] text-gold">{(r.name.trim().split(/\s+/).at(-1) ?? "").charAt(0).toUpperCase()}</span>}
        <div className="min-w-0">
          <p className="text-[15px] font-medium text-ivory">{r.name}</p>
          {role && <p className="mt-0.5 text-[13px] leading-5 text-silver">{role}</p>}
        </div>
      </div>
    </li>
  );
}
