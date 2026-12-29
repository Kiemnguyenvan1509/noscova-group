"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";

/**
 * Product photos: swipe / scroll-snap slider with arrows, counter and thumbnails,
 * plus a full-screen viewer (native <dialog>) to inspect details.
 */
export function ProductGallery({ images, alt, index: i, onIndex: setI }: { images: string[]; alt: string; index: number; onIndex: (n: number) => void }) {
  const t = useTranslations("gallery");
  const [zoom, setZoom] = useState(false);
  const many = images.length > 1;
  const thumbs = useRef<HTMLDivElement>(null);

  // keep the active thumbnail in view (moves the strip only, never the page)
  useEffect(() => {
    const strip = thumbs.current;
    const el = strip?.children[i] as HTMLElement | undefined;
    if (!strip || !el) return;
    strip.scrollTo({ left: el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [i]);

  if (!images.length) return null;
  return (
    <div>
      <div className="relative">
        <Slides images={images} alt={alt} index={i} onIndex={setI} fit="cover" className="aspect-square rounded-[28px] border border-line" onOpen={() => setZoom(true)} />
        {many && <Arrows count={images.length} index={i} onIndex={setI} />}
        <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-3">
          {many && <span className="rounded-full bg-deep/70 px-3 py-1.5 text-[12px] tracking-[0.14em] text-ivory backdrop-blur">{i + 1} / {images.length}</span>}
        </div>
        <button
          type="button"
          onClick={() => setZoom(true)}
          aria-label={t("zoom")}
          className="absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-deep/70 text-ivory backdrop-blur transition-colors hover:bg-gold hover:text-ink"
        >
          <Icon name="search" size={18} />
        </button>
      </div>

      {many && (
        <div ref={thumbs} className="no-scrollbar relative mt-4 flex gap-3 overflow-x-auto pb-1" role="tablist" aria-label={t("thumbs")}>
          {images.map((src, n) => (
            <button
              key={src + n}
              type="button"
              role="tab"
              aria-selected={n === i}
              aria-label={t("photo", { n: n + 1, total: images.length })}
              onClick={() => setI(n)}
              className={cn(
                "relative aspect-square w-[72px] shrink-0 overflow-hidden rounded-[12px] border-2 transition-all duration-300 md:w-20",
                n === i ? "border-gold opacity-100" : "border-transparent opacity-55 hover:opacity-90",
              )}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <Lightbox open={zoom} onClose={() => setZoom(false)} images={images} alt={alt} index={i} onIndex={setI} />
    </div>
  );
}

/** Scroll-snap track kept in sync with `index` (arrows/thumbs move it, swiping updates it). */
function Slides({
  images, alt, index, onIndex, fit, className, onOpen,
}: { images: string[]; alt: string; index: number; onIndex: (n: number) => void; fit: "cover" | "contain"; className?: string; onOpen?: () => void }) {
  const t = useTranslations("gallery");
  const track = useRef<HTMLDivElement>(null);
  const fromScroll = useRef(false);

  // index → scroll position
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (fromScroll.current) { fromScroll.current = false; return; }
    el.scrollTo({ left: index * el.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [index]);

  // scroll position → index (after a swipe settles)
  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== index && Math.abs(el.scrollLeft - n * el.clientWidth) < 4) {
      fromScroll.current = true;
      onIndex(n);
    }
  }, [index, onIndex]);

  return (
    <div
      ref={track}
      onScroll={onScroll}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={alt}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); onIndex(Math.min(images.length - 1, index + 1)); }
        if (e.key === "ArrowLeft") { e.preventDefault(); onIndex(Math.max(0, index - 1)); }
      }}
      className={cn("no-scrollbar relative flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain outline-none focus-visible:ring-2 focus-visible:ring-gold", className)}
    >
      {images.map((src, n) => (
        <div key={src + n} className="relative h-full w-full shrink-0 snap-center" aria-hidden={n !== index}>
          <Image
            src={src}
            alt={n === 0 ? alt : `${alt} — ${t("photo", { n: n + 1, total: images.length })}`}
            fill
            priority={n === 0 && fit === "cover"}
            sizes={fit === "cover" ? "(min-width:1024px) 50vw, 100vw" : "100vw"}
            className={fit === "cover" ? "object-cover" : "object-contain"}
            onClick={onOpen}
            style={onOpen ? { cursor: "zoom-in" } : undefined}
          />
        </div>
      ))}
    </div>
  );
}

function Arrows({ count, index, onIndex, light = false }: { count: number; index: number; onIndex: (n: number) => void; light?: boolean }) {
  const t = useTranslations("gallery");
  const btn = cn(
    "absolute top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full backdrop-blur transition-all duration-300 disabled:pointer-events-none disabled:opacity-0",
    light ? "bg-ivory/10 text-ivory hover:bg-gold hover:text-ink" : "bg-deep/70 text-ivory hover:bg-gold hover:text-ink",
  );
  return (
    <>
      <button type="button" className={cn(btn, "left-4")} onClick={() => onIndex(index - 1)} disabled={index === 0} aria-label={t("prev")}>
        <Icon name="arrow" size={18} className="rotate-180" />
      </button>
      <button type="button" className={cn(btn, "right-4")} onClick={() => onIndex(index + 1)} disabled={index === count - 1} aria-label={t("next")}>
        <Icon name="arrow" size={18} />
      </button>
    </>
  );
}

function Lightbox({ open, onClose, images, alt, index, onIndex }: { open: boolean; onClose: () => void; images: string[]; alt: string; index: number; onIndex: (n: number) => void }) {
  const t = useTranslations("gallery");
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={alt}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none bg-deep/95 p-0 text-ivory backdrop:bg-deep/90"
    >
      {open && (
        <div className="relative flex h-full flex-col" data-lenis-prevent>
          <div className="flex items-center justify-between px-5 py-4 md:px-8">
            <span className="text-[13px] tracking-[0.14em] text-silver">{index + 1} / {images.length}</span>
            <button type="button" onClick={onClose} aria-label={t("close")} className="grid h-11 w-11 place-items-center rounded-full border border-line text-silver transition-colors hover:border-gold hover:text-gold">
              <Icon name="plus" size={20} className="rotate-45" />
            </button>
          </div>
          <div className="relative min-h-0 flex-1 px-2 pb-6 md:px-20">
            <Slides images={images} alt={alt} index={index} onIndex={onIndex} fit="contain" className="h-full" />
            {images.length > 1 && <Arrows count={images.length} index={index} onIndex={onIndex} light />}
          </div>
        </div>
      )}
    </dialog>
  );
}
