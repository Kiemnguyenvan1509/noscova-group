"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";

export type LegalKind = "privacy" | "terms";
const EVENT = "nv:legal";
const isKind = (v: string): v is LegalKind => v === "privacy" || v === "terms";

/** Opens the policy pop-up from anywhere (footer, contact form consent line…). */
export function openLegal(kind: LegalKind) {
  window.dispatchEvent(new CustomEvent<LegalKind>(EVENT, { detail: kind }));
}

export function LegalLink({ kind, className, children }: { kind: LegalKind; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={`#${kind}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        openLegal(kind);
      }}
    >
      {children}
    </a>
  );
}

/**
 * Native <dialog>: focus trap, Esc to close and inert background come for free.
 * Bodies are rendered on the server and passed in, so the text is in the HTML for SEO.
 */
export function LegalModal({ privacy, terms, updated }: { privacy: React.ReactNode; terms: React.ReactNode; updated: string | null }) {
  const t = useTranslations();
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<LegalKind>("privacy");

  const open = useCallback((k: LegalKind) => {
    setKind(k);
    const d = ref.current;
    if (d && !d.open) d.showModal();
    body.current?.scrollTo({ top: 0 });
    if (location.hash !== `#${k}`) history.replaceState(null, "", `#${k}`);
  }, []);

  const close = useCallback(() => ref.current?.close(), []);

  useEffect(() => {
    const onEvent = (e: Event) => open((e as CustomEvent<LegalKind>).detail);
    const fromHash = () => {
      const h = location.hash.slice(1);
      if (isKind(h)) open(h);
    };
    window.addEventListener(EVENT, onEvent);
    window.addEventListener("hashchange", fromHash);
    fromHash();
    return () => {
      window.removeEventListener(EVENT, onEvent);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [open]);

  const onClose = () => {
    if (isKind(location.hash.slice(1))) history.replaceState(null, "", location.pathname + location.search);
  };

  const date = updated ? new Date(updated).toLocaleDateString(t("legal.dateLocale"), { day: "2-digit", month: "2-digit", year: "numeric" }) : null;
  const tabs: LegalKind[] = ["privacy", "terms"];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && close()}
      aria-labelledby="legal-title"
      className="legal-dialog fixed inset-0 m-auto h-fit w-[min(calc(100%_-_24px),820px)] max-w-none max-h-[min(88svh,900px)] overflow-hidden rounded-[24px] border border-line bg-raised p-0 text-ivory shadow-[0_40px_120px_rgba(0,0,0,.6)] backdrop:bg-deep/80 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[min(88svh,900px)] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 pb-5 pt-6 md:px-10 md:pt-8">
          <div>
            <div role="tablist" aria-label={t("legal.tabs")} className="flex flex-wrap gap-2">
              {tabs.map((k) => (
                <button
                  key={k}
                  role="tab"
                  type="button"
                  aria-selected={kind === k}
                  onClick={() => open(k)}
                  className={cn(
                    "min-h-10 rounded-full border px-4 text-[12px] font-medium uppercase tracking-[0.16em] transition-colors duration-300",
                    kind === k ? "border-gold bg-gold text-ink" : "border-line text-silver hover:border-gold/60 hover:text-gold",
                  )}
                >
                  {t(`footer.${k}`)}
                </button>
              ))}
            </div>
            <h2 id="legal-title" className="mt-5 text-[clamp(30px,4vw,44px)] leading-tight text-ivory">{t(`footer.${kind}`)}</h2>
            {date && <p className="mt-1 text-[13px] text-silver">{t("legal.updated")} {date}</p>}
          </div>
          <button type="button" onClick={close} aria-label={t("nav.close")} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-silver transition-colors hover:border-gold hover:text-gold">
            <Icon name="plus" size={20} className="rotate-45" />
          </button>
        </header>
        <div ref={body} data-lenis-prevent className="overflow-y-auto overscroll-contain px-6 pb-10 pt-6 md:px-10">
          <div role="tabpanel" hidden={kind !== "privacy"}>{privacy ?? <p className="text-silver">{t("legal.empty")}</p>}</div>
          <div role="tabpanel" hidden={kind !== "terms"}>{terms ?? <p className="text-silver">{t("legal.empty")}</p>}</div>
        </div>
      </div>
    </dialog>
  );
}
