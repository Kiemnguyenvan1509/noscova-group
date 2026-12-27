"use client";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn, EASE } from "@/lib/utils";
import type { Settings } from "@/content/types";

const NAV = [
  { key: "home", href: "/" },
  { key: "about", href: "/about-us" },
  { key: "businesses", href: "/our-businesses" },
  { key: "products", href: "/products-services" },
  { key: "projects", href: "/projects-partners" },
  { key: "news", href: "/news" },
] as const;

export function Header({ social }: { social: Settings["social"] }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 300 && y > prev && !open);
  });

  // close the mobile menu once the new page is shown
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) { setShownPath(pathname); setOpen(false); }
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const otherLocale = locale === "en" ? "vi" : "en";

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.6, ease: EASE }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
          scrolled ? "border-b border-line bg-base/70 backdrop-blur-xl" : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-3 sm:gap-8">
          <Link href="/" aria-label="NOSCOVA GROUP — Home" className="relative z-10 shrink-0">
            <Image src="/images/logo.png" alt="NOSCOVA" width={132} height={38} priority className="h-[34px] w-auto" />
          </Link>

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-9">
              {NAV.map((n) => (
                <li key={n.key}>
                  <Link
                    href={n.href}
                    className={cn("group relative py-2 text-[13.5px] tracking-wide transition-colors duration-300", isActive(n.href) ? "text-gold" : "text-silver hover:text-ivory")}
                  >
                    {t(n.key)}
                    <span className={cn("absolute -bottom-0.5 left-0 h-px w-full origin-left bg-gold transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]", isActive(n.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-5">
            <Link href={pathname} locale={otherLocale} className="flex min-h-11 items-center rounded-full border border-gold/50 px-3.5 text-[13px] tracking-[0.12em] text-silver transition-colors hover:text-gold sm:border-0 sm:px-0 sm:text-[12px] sm:tracking-[0.2em]" aria-label={t("switchLang")}>
              <span className={locale === "en" ? "text-gold" : ""}>EN</span>
              <span className="mx-2 opacity-40">/</span>
              <span className={locale === "vi" ? "text-gold" : ""}>VI</span>
            </Link>
            <Link
              href="/contact"
              className="group relative hidden min-h-11 min-w-[120px] items-center justify-center overflow-hidden rounded-full border border-gold/60 px-6 text-[13px] font-medium text-gold transition-colors duration-500 hover:text-ink md:inline-flex"
            >
              <span className="absolute inset-0 translate-y-full rounded-full bg-gold transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0" />
              <span className="relative">{t("contactUs")}</span>
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t("close") : t("menu")}
              className="relative z-10 grid h-11 w-11 place-items-center xl:hidden"
            >
              <span className={cn("absolute h-px w-6 bg-gold transition-transform duration-500", open ? "rotate-45" : "-translate-y-[4px]")} />
              <span className={cn("absolute h-px w-6 bg-gold transition-transform duration-500", open ? "-rotate-45" : "translate-y-[4px]")} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="spotlight-center fixed inset-0 z-40 flex flex-col bg-base pt-[var(--header-h)] xl:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <nav aria-label="Mobile" className="container-x flex-1 overflow-y-auto pt-6">
              <ul>
                {[...NAV, { key: "contact", href: "/contact" } as const].map((n, i) => (
                  <motion.li
                    key={n.key}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.25 + i * 0.05 }}
                    className="border-b border-line"
                  >
                    <Link href={n.href} className={cn("flex items-center justify-between py-4 font-display text-[clamp(28px,7vw,40px)]", isActive(n.href) ? "text-gold" : "text-ivory")}>
                      {t(n.key)}
                      <span className="text-[22px] text-gold">→</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="container-x flex items-center justify-end py-8"
            >
              <div className="flex gap-5 text-[12px] tracking-[0.2em] text-gold">
                {social.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.name}>{s.label}</a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
