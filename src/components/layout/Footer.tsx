import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getBusinesses, getPages, getSettings } from "@/lib/cms";
import { tr } from "@/lib/utils";
import { Reveal } from "@/components/motion/Reveal";
import { LegalLink } from "@/components/layout/LegalModal";
import { CookieSettingsLink } from "@/components/layout/CookieConsent";

export async function Footer() {
  const t = await getTranslations();
  const locale = await getLocale();
  const [businesses, site, { footer }] = await Promise.all([getBusinesses(), getSettings(), getPages()]);
  const tagline = tr(footer.tagline, locale);
  const year = new Date().getFullYear();
  const col = "flex flex-col gap-3.5 text-[14px] text-silver";
  const a = "w-fit md:whitespace-nowrap transition-colors duration-300 hover:text-gold";

  return (
    <footer className="relative overflow-hidden border-t border-line bg-deep">
      <div aria-hidden className="ghost-text pointer-events-none absolute -bottom-[0.18em] left-1/2 -translate-x-1/2 text-[clamp(120px,22vw,360px)]">NOSCOVA</div>
      <div className="container-x relative pb-10 pt-24">
        <div className="grid gap-14 lg:grid-cols-[auto_1fr] xl:gap-32">
          <Reveal>
            <Image src="/images/logo.png" alt="NOSCOVA" width={168} height={48} className="h-12 w-auto lg:h-14" />
            {tagline && <p className="mt-7 max-w-sm text-[15px] leading-7 text-silver">{tagline}</p>}
          </Reveal>
          <Reveal delay={0.1} className="grid grid-cols-[0.8fr_1fr] gap-x-6 gap-y-10 md:flex md:justify-between">
            <div className={col}>
              <p className="eyebrow mb-2 !text-gold">{t("footer.company")}</p>
              <Link className={a} href="/about-us">{t("nav.about")}</Link>
              <Link className={a} href="/projects-partners">{t("nav.projects")}</Link>
              <Link className={a} href="/news">{t("nav.news")}</Link>
              <Link className={a} href="/contact">{t("nav.contact")}</Link>
            </div>
            <div className={col}>
              <p className="eyebrow mb-2 !text-gold">{t("footer.businesses")}</p>
              {businesses.map((b) => (
                <Link key={b.slug} className={a} href={`/our-businesses/${b.slug}`}>{tr(b.title, locale)}</Link>
              ))}
            </div>
            <div className={col}>
              <p className="eyebrow mb-2 !text-gold">{t("footer.explore")}</p>
              <Link className={a} href="/products-services">{t("nav.products")}</Link>
              <Link className={a} href="/our-businesses">{t("nav.businesses")}</Link>
            </div>
            <div className={col}>
              <p className="eyebrow mb-2 !text-gold">{t("footer.connect")}</p>
              {site.social.map((s) => (
                <a key={s.label} className={a} href={s.href} target="_blank" rel="noreferrer">{s.name}</a>
              ))}
              <a className={`${a} break-all`} href={`mailto:${site.email}`}>{site.email}</a>
            </div>
          </Reveal>
        </div>
        <div className="mt-24 flex flex-col gap-4 border-t border-line pt-7 text-[12.5px] text-silver/80 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} NOSCOVA GROUP</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <LegalLink kind="privacy" className={a}>{t("footer.privacy")}</LegalLink>
            <LegalLink kind="terms" className={a}>{t("footer.terms")}</LegalLink>
            <CookieSettingsLink className={`${a} cursor-pointer`}>{t("cookies.settings")}</CookieSettingsLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
