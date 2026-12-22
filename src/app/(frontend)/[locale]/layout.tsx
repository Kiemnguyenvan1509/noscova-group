import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BackToTop, GridLines, Preloader, ScrollProgress } from "@/components/layout/Chrome";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SITE_URL } from "@/lib/utils";
import { getLegal, getSettings } from "@/lib/cms";
import { LegalModal } from "@/components/layout/LegalModal";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { RichContent } from "@/components/sections/RichContent";
import "../globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const inter = Inter({ subsets: ["latin", "vietnamese"], weight: ["300", "400", "500"], variable: "--font-inter", display: "swap" });

export const viewport: Viewport = { themeColor: "#0C0E1B" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const vi = locale === "vi";
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: "NOSCOVA GROUP", template: "%s · NOSCOVA GROUP" },
    description: vi
      ? "NOSCOVA GROUP — tập đoàn đa ngành: máy oxy cao áp HPO, vật liệu thép & kim loại, peptide & skin booster. Trụ sở tại TP. Hồ Chí Minh."
      : "NOSCOVA GROUP — a diversified group in HPO hyperbaric oxygen machines, steel materials, and peptides & skin boosters, headquartered in Ho Chi Minh City.",
    ...(process.env.NOINDEX === "1" && { robots: { index: false, follow: false } }),
    openGraph: { siteName: "NOSCOVA GROUP", type: "website", locale: vi ? "vi_VN" : "en_US", images: ["/images/hero-wall.webp"] },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [messages, settings, legal, t] = await Promise.all([getMessages(), getSettings(), getLegal(), getTranslations("nav")]);
  const pick = (d: { en?: unknown; vi?: unknown }) => (locale === "vi" ? d.vi ?? d.en : d.en ?? d.vi);
  const legalClass = "space-y-5 text-[15.5px] leading-7 text-silver [&_a]:text-gold [&_a]:underline [&_h2]:pt-4 [&_h2]:text-[26px] [&_h2]:leading-tight [&_h2]:text-ivory [&_h3]:text-[21px] [&_h3]:text-ivory [&_li]:mt-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_strong]:text-ivory [&_ul]:list-disc [&_ul]:pl-6 [&_li::marker]:text-gold";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "NOSCOVA GROUP",
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.png`,
    email: settings.email,
    address: { "@type": "PostalAddress", addressLocality: "Ho Chi Minh City", addressCountry: "VN" },
    sameAs: settings.social.map((s) => s.href).filter((h) => h.startsWith("http")),
  };

  return (
    <html lang={locale} className={`${cormorant.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('nv-loaded'))document.documentElement.classList.add('nv-loaded')}catch(e){}" }} />
      </head>
      <body>
        <a href="#main" className="sr-only z-[70] rounded-full bg-gold px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          {t("skip")}
        </a>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <SmoothScroll />
          <Preloader />
          <ScrollProgress />
          <GridLines />
          <Header social={settings.social} />
          <div id="main" className="relative z-10">{children}</div>
          <Footer />
          <LegalModal
            updated={legal.updated}
            privacy={pick(legal.privacy) ? <RichContent doc={pick(legal.privacy)} className={legalClass} /> : null}
            terms={pick(legal.terms) ? <RichContent doc={pick(legal.terms)} className={legalClass} /> : null}
          />
          <CookieConsent text={locale === "vi" ? legal.cookieText.vi : legal.cookieText.en} ga4Id={settings.ga4Id} gtmId={settings.gtmId} />
          <BackToTop />
        </NextIntlClientProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
