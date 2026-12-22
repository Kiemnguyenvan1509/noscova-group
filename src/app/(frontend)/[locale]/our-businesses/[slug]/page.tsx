import { notFound } from "next/navigation";
import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBlock } from "@/components/sections/CtaBlock";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { Link } from "@/i18n/navigation";
import { Notice } from "@/components/sections/Notice";
import { getBusinesses, getProducts } from "@/lib/cms";
import { tr } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";
import { routing } from "@/i18n/routing";

export async function generateStaticParams() {
  const businesses = await getBusinesses();
  return routing.locales.flatMap((locale) => businesses.map((b) => ({ locale, slug: b.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const b = (await getBusinesses()).find((x) => x.slug === slug);
  if (!b) return {};
  return pageMeta(locale, `/our-businesses/${slug}`, tr(b.title, locale), tr(b.short, locale), b.image);
}

export default async function BusinessDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [businesses, products] = await Promise.all([getBusinesses(), getProducts()]);
  const b = businesses.find((x) => x.slug === slug);
  if (!b) notFound();
  const vi = locale === "vi";
  const list = products.filter((p) => p.business === b.slug);
  return (
    <>
      <PageHero
        crumbs={[{ label: vi ? "Trang chủ" : "Home", href: "/" }, { label: vi ? "Lĩnh vực" : "Our Businesses", href: "/our-businesses" }, { label: b.index }]}
        ghost={b.index}
        eyebrow={`${b.index} · ${vi ? "Lĩnh vực" : "Business"}`}
        title={tr(b.title, locale)}
        text={tr(b.description, locale)}
        image={b.image}
      />
      <section className="py-28">
        <div className="container-x grid gap-16 lg:grid-cols-[1fr_1.2fr]">
          <SectionHeader eyebrow={vi ? "Năng lực" : "Capabilities"} title={vi ? "Chúng tôi mang đến" : "What we deliver"} />
          <Stagger className="border-t border-line">
            {b.capabilities.map((c, n) => (
              <RevealItem key={c.en} className="flex items-center gap-8 border-b border-line py-8">
                <span className="font-display text-[40px] text-gold">0{n + 1}</span>
                <span className="text-[20px] text-ivory">{tr(c, locale)}</span>
              </RevealItem>
            ))}
          </Stagger>
          {b.notice && <Reveal className="lg:col-start-2"><Notice title={vi ? "Lưu ý" : "Please note"} text={tr(b.notice, locale)} /></Reveal>}
        </div>
      </section>
      {list.length > 0 && (
        <section className="pb-28">
          <div className="container-x">
            <SectionHeader eyebrow={vi ? "Sản phẩm tiêu biểu" : "Featured products"} title={vi ? "Danh mục trong lĩnh vực" : "In this business"} />
            <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => (
                <Reveal key={p.slug}>
                  <Link href={`/products-services/${p.slug}`} className="group block overflow-hidden rounded-[24px] border border-line bg-raised">
                    <div className="relative aspect-[4/3] overflow-hidden"><Image src={p.image} alt={p.name} fill sizes="33vw" className="object-cover transition-transform duration-[1.2s] group-hover:scale-105" /></div>
                    <div className="p-7"><p className="eyebrow">{tr(p.category, locale)}</p><h3 className="mt-3 text-[26px] text-ivory group-hover:text-gold">{p.name}</h3></div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBlock eyebrow={vi ? "Tư vấn" : "Enquire"} title={vi ? "Trao đổi cùng chuyên gia." : "Talk to a specialist."} text={vi ? "Đội ngũ của chúng tôi sẽ giúp bạn tìm giải pháp phù hợp." : "Our team will help you find the right solution."} primary={vi ? "Yêu cầu báo giá" : "Request a quote"} href={{ pathname: "/contact", query: { interest: b.slug } }} />
    </>
  );
}
