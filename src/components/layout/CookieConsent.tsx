"use client";
import { AnimatePresence, motion } from "motion/react";
import Script from "next/script";
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { EASE, cn } from "@/lib/utils";
import { LegalLink } from "@/components/layout/LegalModal";

/**
 * Cookie consent (privacy-by-default): nothing but essential storage runs until the
 * visitor chooses. Analytics (GA4 / GTM) is only injected after "Accept".
 * Choice lives in localStorage for 12 months; the footer link re-opens the panel.
 */
const KEY = "nv-consent";
const VERSION = 1;
const MAX_AGE = 365 * 24 * 60 * 60 * 1000;
const EVENT = "nv:cookies";

type Consent = { v: number; analytics: boolean; at: number };

function read(): Consent | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? "null") as Consent | null;
    if (!c || c.v !== VERSION || Date.now() - c.at > MAX_AGE) return null;
    return c;
  } catch {
    return null;
  }
}

/** Remove analytics cookies set before consent was withdrawn. */
function clearAnalyticsCookies() {
  const host = location.hostname;
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0].trim();
    if (!/^(_ga|_gid|_gat|_gcl)/.test(name)) continue;
    for (const domain of ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

function openCookieSettings() {
  window.dispatchEvent(new Event(EVENT));
}

export function CookieSettingsLink({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} onClick={openCookieSettings}>
      {children}
    </button>
  );
}

export function CookieConsent({ text, ga4Id, gtmId }: { text: string; ga4Id?: string; gtmId?: string }) {
  const t = useTranslations("cookies");
  const [consent, setConsent] = useState<Consent | null>(null);
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const c = read();
    const id = window.setTimeout(() => {
      if (!c) return setOpen(true);
      setConsent(c);
      setAnalytics(c.analytics);
    }, c ? 0 : 1400); // first visit: let the page (and preloader) settle before asking
    const reopen = () => {
      const cur = read();
      setAnalytics(cur?.analytics ?? false);
      setDetails(true);
      setOpen(true);
    };
    window.addEventListener(EVENT, reopen);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener(EVENT, reopen);
    };
  }, []);

  const save = useCallback(
    (allowAnalytics: boolean) => {
      const next: Consent = { v: VERSION, analytics: allowAnalytics, at: Date.now() };
      localStorage.setItem(KEY, JSON.stringify(next));
      const withdrawn = consent?.analytics && !allowAnalytics;
      setConsent(next);
      setAnalytics(allowAnalytics);
      setOpen(false);
      setDetails(false);
      if (withdrawn) {
        clearAnalyticsCookies();
        location.reload(); // scripts already running cannot be unloaded
      }
    },
    [consent],
  );

  const load = consent?.analytics;

  return (
    <>
      {load && ga4Id && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4Id}');`}
          </Script>
        </>
      )}
      {load && gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      )}

      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-modal="false"
            aria-labelledby="cookie-title"
            data-lenis-prevent
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16, transition: { duration: 0.25 } }}
            transition={{ duration: 0.6, ease: EASE }}
            className="fixed inset-x-3 bottom-3 z-[60] max-h-[calc(100svh_-_24px)] overflow-y-auto overscroll-contain rounded-[22px] border border-line bg-raised/95 p-6 text-ivory shadow-[0_30px_90px_rgba(0,0,0,.55)] backdrop-blur-md sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[440px] md:p-7"
          >
            <p className="eyebrow">{t("eyebrow")}</p>
            <h2 id="cookie-title" className="mt-3 text-[26px] leading-tight text-ivory">{t("title")}</h2>
            <p className="copy mt-3 text-[14px] leading-6 text-silver">
              {text}{" "}
              <LegalLink kind="privacy" className="text-gold underline underline-offset-4 hover:text-gold-light">{t("policy")}</LegalLink>
            </p>

            {details && (
              <ul className="mt-5 divide-y divide-line rounded-[16px] border border-line">
                <li className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <p className="text-[14px] font-medium text-ivory">{t("essential")}</p>
                    <p className="copy mt-1 text-[12.5px] leading-5 text-silver">{t("essentialText")}</p>
                  </div>
                  <span className="shrink-0 pt-0.5 text-[12px] uppercase tracking-[0.14em] text-gold-muted">{t("alwaysOn")}</span>
                </li>
                <li className="flex items-start justify-between gap-4 p-4">
                  <label htmlFor="cookie-analytics" className="cursor-pointer">
                    <span className="block text-[14px] font-medium text-ivory">{t("analytics")}</span>
                    <span className="copy mt-1 block text-[12.5px] leading-5 text-silver">{t("analyticsText")}</span>
                  </label>
                  <button
                    id="cookie-analytics"
                    type="button"
                    role="switch"
                    aria-checked={analytics}
                    onClick={() => setAnalytics((a) => !a)}
                    className={cn("relative mt-0.5 h-7 w-12 shrink-0 rounded-full border transition-colors duration-300", analytics ? "border-gold bg-gold" : "border-line bg-base")}
                  >
                    <span className={cn("absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full transition-all duration-300", analytics ? "left-[calc(100%-24px)] bg-ink" : "left-1 bg-silver")} />
                    <span className="sr-only">{t("analytics")}</span>
                  </button>
                </li>
              </ul>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              {details ? (
                <button type="button" onClick={() => save(analytics)} className="col-span-2 min-h-12 rounded-full bg-gold px-5 text-[13.5px] font-medium text-ink transition-colors hover:bg-gold-light">
                  {t("save")}
                </button>
              ) : (
                <>
                  <button type="button" onClick={() => save(false)} className="min-h-12 rounded-full border border-gold/60 px-4 text-[13.5px] font-medium text-gold transition-colors hover:border-gold hover:bg-gold/10">
                    {t("reject")}
                  </button>
                  <button type="button" onClick={() => save(true)} className="min-h-12 rounded-full bg-gold px-4 text-[13.5px] font-medium text-ink transition-colors hover:bg-gold-light">
                    {t("accept")}
                  </button>
                </>
              )}
            </div>
            {!details && (
              <button type="button" onClick={() => setDetails(true)} className="mt-4 min-h-11 w-full text-[12.5px] uppercase tracking-[0.16em] text-silver underline-offset-4 transition-colors hover:text-gold hover:underline">
                {t("customize")}
              </button>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
