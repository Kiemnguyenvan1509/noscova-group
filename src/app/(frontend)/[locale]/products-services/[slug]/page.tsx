import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { Button } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { Notice } from "@/components/sections/Notice";
import { ChoiceEnquire, ChoiceGallery, ChoiceOptions, ProductChoice } from "@/components/sections/ProductChoice";
import { getBusinesses, getProducts } from "@/lib/cms";
import { tr } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/utils";

export async function generateStaticParams() {
  const products = await getProducts();
  return routing.locales.flatMap((locale) => products.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const p = (await getProducts()).find((x) => x.slug === slug);
  if (!p) return {};
  return pageMeta(locale, `/products-services/${slug}`, p.name, tr(p.short, locale), p.image, p.seo);
}

export default async function ProductDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [products, businesses] = await Promise.all([getProducts(), getBusinesses()]);
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const t = await getTranslations();
  const biz = businesses.find((b) => b.slug === p.business) ?? businesses[0];
  const related = products.filter((x) => x.business === p.business && x.slug !== p.slug);
  const jsonLd = { "@context": "https://schema.org", "@type": "Product", name: p.name, description: tr(p.description, locale), image: [p.image, ...(p.gallery ?? [])].map((i) => `${SITE_URL}${i}`), brand: { "@type": "Organization", name: "NOSCOVA GROUP" } };

  return (
    <>
      <section className="spotlight relative pt-[calc(var(--header-h)+60px)] pb-24">
        <ProductChoice product={p}>
        <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal y={40} className="min-w-0 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
            <ChoiceGallery />
          </Reveal>
          <div>
            <Reveal y={10}>
              <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap gap-3 text-[12px] uppercase tracking-[0.2em] text-silver">
                <Link href="/products-services" className="hover:text-gold">{t("nav.products")}</Link>
                <span className="text-gold-muted">/</span>
                <Link href={`/our-businesses/${biz.slug}`} className="hover:text-gold">{tr(biz.title, locale)}</Link>
              </nav>
            </Reveal>
            <Reveal y={10}><p className="eyebrow">{tr(p.category, locale)}</p></Reveal>
            <SplitText as="h1" trigger="mount" delay={0.15} text={p.name} className="mt-5 text-[clamp(42px,5.5vw,76px)] leading-[1.02] text-ivory" />
            <Reveal delay={0.3}><p className="copy mt-7 text-[17px] font-light leading-8 text-silver">{tr(p.description, locale)}</p></Reveal>
            {(p.variants?.length || p.colors?.length) ? <Reveal delay={0.35}><ChoiceOptions className="mt-10" /></Reveal> : null}
            <Reveal delay={0.4}>
              <h2 className="mt-12 text-[13px] font-medium uppercase tracking-[0.24em] text-gold" style={{ fontFamily: "var(--font-sans)" }}>{t("products.specs")}</h2>
              <dl className="mt-4 border-t border-line">
                {p.specs.map((s) => (
                  <div key={s.label.en} className="flex justify-between gap-6 border-b border-line py-4 text-[15px]">
                    <dt className="text-silver">{tr(s.label, locale)}</dt>
                    <dd className="text-right text-ivory">{tr(s.value, locale)}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            {biz?.notice && <Reveal delay={0.45}><Notice className="mt-8" title={t("products.notice")} text={tr(biz.notice, locale)} /></Reveal>}
            <Reveal delay={0.5} className="mt-10 flex flex-wrap gap-4">
              <ChoiceEnquire />
              <Button href="/products-services" variant="outline">{t("common.back")}</Button>
            </Reveal>
          </div>
        </div>
        </ProductChoice>
      </section>
      {related.length > 0 && (
        <section className="pb-28">
          <div className="container-x">
            <h2 className="text-[40px] text-ivory">{t("products.related")}</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <Reveal key={r.slug}>
                  <Link href={`/products-services/${r.slug}`} className="group block overflow-hidden rounded-[24px] border border-line bg-raised">
                    <div className="relative aspect-[4/3] overflow-hidden"><Image src={r.image} alt={r.name} fill sizes="33vw" className="object-cover transition-transform duration-[1.2s] group-hover:scale-105" /></div>
                    <div className="p-7"><p className="eyebrow">{tr(r.category, locale)}</p><h3 className="mt-3 text-[24px] text-ivory group-hover:text-gold">{r.name}</h3></div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
