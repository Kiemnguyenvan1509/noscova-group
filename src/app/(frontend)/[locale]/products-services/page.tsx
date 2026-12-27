import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBlock } from "@/components/sections/CtaBlock";
import { ProductGrid } from "@/components/sections/ProductGrid";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { RevealItem, Stagger } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { getBusinesses, getPages, getProducts, getServices } from "@/lib/cms";
import { tr } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const vi = locale === "vi";
  return pageMeta(locale, "/products-services", vi ? "Sản phẩm & Dịch vụ" : "Products & Services", vi ? "Máy oxy cao áp HPO, inox, thép carbon, nhôm, thép mạ kẽm, peptide và skin booster — kèm tư vấn, lắp đặt, bảo hành." : "HPO machines, stainless and carbon steel, aluminium, galvanized steel, peptides and skin boosters — with consultation, installation and warranty.");
}

export default async function ProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const vi = locale === "vi";
  const [{ products: c }, services, products, businesses] = await Promise.all([getPages(), getServices(), getProducts(), getBusinesses()]);
  return (
    <>
      <PageHero
        crumbs={[{ label: vi ? "Trang chủ" : "Home", href: "/" }, { label: vi ? "Sản phẩm & Dịch vụ" : "Products & Services" }]}
        ghost={vi ? "SẢN PHẨM" : "PRODUCTS"}
        eyebrow={tr(c.hero.eyebrow, locale)}
        title={tr(c.hero.title, locale)}
        text={tr(c.hero.text, locale)}
      />
      <section className="pb-28">
        <div className="container-x"><ProductGrid products={products} businesses={businesses} /></div>
      </section>
      <section className="py-28">
        <div className="container-x">
          <SectionHeader ghost="SERVICES" eyebrow={tr(c.services.eyebrow, locale)} title={tr(c.services.title, locale)} />
          <Stagger className="mt-16 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s, n) => (
              <RevealItem key={n} className="group border-b border-r border-line p-10 transition-colors duration-700 hover:bg-raised">
                <Icon name={s.icon} size={30} className="text-gold transition-transform duration-700 group-hover:-translate-y-1" />
                <h3 className="mt-10 text-[26px] text-ivory">{tr(s.title, locale)}</h3>
                <p className="copy mt-3 text-[15px] leading-7 text-silver">{tr(s.text, locale)}</p>
              </RevealItem>
            ))}
          </Stagger>
        </div>
      </section>
      <CtaBlock eyebrow={tr(c.cta.eyebrow, locale)} title={tr(c.cta.title, locale)} text={tr(c.cta.text, locale)} primary={tr(c.cta.button, locale)} />
    </>
  );
}
