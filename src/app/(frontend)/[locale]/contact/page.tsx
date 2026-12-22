import Image from "next/image";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { ContactForm } from "@/components/sections/ContactForm";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { getBusinesses, getSettings } from "@/lib/cms";
import { tr } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const vi = locale === "vi";
  return pageMeta(locale, "/contact", vi ? "Liên hệ" : "Contact", vi ? "Liên hệ NOSCOVA GROUP — hợp tác, tư vấn sản phẩm, truyền thông." : "Contact NOSCOVA GROUP — partnerships, product enquiries and media.");
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const vi = locale === "vi";
  const [site, businesses] = await Promise.all([getSettings(), getBusinesses()]);
  const items = [
    { icon: "pin" as const, label: t("headquarters"), value: tr(site.address, locale) },
    { icon: "phone" as const, label: t("hotline"), value: site.hotline, href: `tel:${site.hotline.replace(/[^+\d]/g, "")}` },
    { icon: "mail" as const, label: "Email", value: site.email, href: `mailto:${site.email}` },
    { icon: "clock" as const, label: t("hours"), value: tr(site.hours, locale) },
  ];
  return (
    <>
      <PageHero
        crumbs={[{ label: vi ? "Trang chủ" : "Home", href: "/" }, { label: vi ? "Liên hệ" : "Contact" }]}
        ghost={vi ? "LIÊN HỆ" : "CONTACT"}
        eyebrow={vi ? "Liên hệ" : "Contact"}
        title={vi ? "Hãy bắt đầu\ncuộc trò chuyện." : "Let’s start\na conversation."}
        text={vi ? "Hợp tác, tư vấn sản phẩm hay truyền thông — đội ngũ của chúng tôi sẽ phản hồi trong vòng một ngày làm việc." : "Partnerships, product enquiries or media — our team will respond within one business day."}
      />
      <section className="pb-28">
        <div className="container-x grid gap-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Stagger className="space-y-10">
            {items.map((it) => (
              <RevealItem key={it.label} className="flex gap-6 border-b border-line pb-8">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/40 text-gold"><Icon name={it.icon} size={20} /></span>
                <div>
                  <p className="eyebrow">{it.label}</p>
                  {it.href ? <a href={it.href} className="mt-2 block whitespace-pre-line text-[19px] text-ivory hover:text-gold">{it.value}</a> : <p className="mt-2 whitespace-pre-line text-[19px] leading-8 text-ivory">{it.value}</p>}
                </div>
              </RevealItem>
            ))}
            <RevealItem>
              <p className="eyebrow mb-4">{t("follow")}</p>
              <div className="flex gap-3">
                {site.social.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="min-h-11 rounded-full border border-line px-5 py-2.5 text-[13px] text-silver transition-colors hover:border-gold hover:text-gold">{s.name}</a>)}
              </div>
            </RevealItem>
          </Stagger>
          <Reveal delay={0.1}><Suspense><ContactForm businesses={businesses} /></Suspense></Reveal>
        </div>
      </section>
      <section className="pb-32">
        <Reveal className="container-x">
          <div className="relative aspect-[21/8] overflow-hidden rounded-[28px] border border-line">
            <Image src="/images/map-hcmc.webp" alt={vi ? "Bản đồ TP. Hồ Chí Minh" : "Map of Ho Chi Minh City"} fill sizes="100vw" className="object-cover opacity-80" />
            <div className="absolute inset-0 grid place-items-center">
              <div className="flex flex-col items-center gap-3 rounded-[18px] border border-line bg-base/80 px-8 py-6 text-center backdrop-blur">
                <span className="relative grid h-12 w-12 place-items-center rounded-full bg-gold text-ink"><Icon name="pin" size={20} /><span className="absolute inset-0 animate-ping rounded-full bg-gold/40" /></span>
                <p className="font-display text-[24px] text-ivory">Noscova Group · Ho Chi Minh City</p>
                <p className="text-[12px] text-gold-muted">{vi ? "Sẽ nhúng Google Maps (giao diện tối)" : "Google Maps (dark style) to be embedded"}</p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
