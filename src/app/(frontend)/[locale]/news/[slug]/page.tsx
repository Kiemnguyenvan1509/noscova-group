import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { NewsCard } from "@/components/sections/Cards";
import { ArrowLink } from "@/components/ui/Button";
import { getPosts } from "@/lib/cms";
import { RichContent } from "@/components/sections/RichContent";
import { formatDate, tr, SITE_URL } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";
import { routing } from "@/i18n/routing";

export async function generateStaticParams() {
  const posts = await getPosts();
  return routing.locales.flatMap((locale) => posts.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const p = (await getPosts()).find((x) => x.slug === slug);
  if (!p) return {};
  return pageMeta(locale, `/news/${slug}`, tr(p.title, locale), tr(p.excerpt, locale), p.image, p.seo);
}

export default async function PostPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const posts = await getPosts();
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();
  const t = await getTranslations();
  const more = posts.filter((x) => x.slug !== slug).slice(0, 3);
  const jsonLd = { "@context": "https://schema.org", "@type": "NewsArticle", headline: tr(p.title, locale), datePublished: p.date, image: [`${SITE_URL}${p.image}`], publisher: { "@type": "Organization", name: "NOSCOVA GROUP" } };
  return (
    <>
      <article>
        <header className="spotlight pt-[calc(var(--header-h)+70px)]">
          <div className="container-x max-w-4xl text-center">
            <Reveal y={10}><ArrowLink href="/news">{t("nav.news")}</ArrowLink></Reveal>
            <Reveal y={10} delay={0.05}><p className="eyebrow mt-10">{tr(p.category, locale)} · {formatDate(p.date, locale)}</p></Reveal>
            <SplitText as="h1" trigger="mount" delay={0.15} text={tr(p.title, locale)} className="mt-6 text-[clamp(38px,5.4vw,72px)] leading-[1.05] text-ivory" />
          </div>
          <Reveal y={40} delay={0.3} className="container-x mt-16">
            <div className="relative aspect-[21/10] overflow-hidden rounded-[28px] border border-line">
              <Image src={p.image} alt="" fill priority sizes="100vw" className="object-cover" />
            </div>
          </Reveal>
        </header>
        <div className="container-x max-w-[760px] py-24">
          <Reveal><p className="copy text-[22px] font-light leading-9 text-ivory">{tr(p.excerpt, locale)}</p></Reveal>
          <Reveal delay={0.05}>
            <RichContent
              doc={locale === "vi" ? p.content?.vi ?? p.content?.en : p.content?.en ?? p.content?.vi}
              className="rich copy mt-7 space-y-7 text-[17px] leading-8 text-silver [&_a]:text-gold [&_a]:underline [&_blockquote]:border-l [&_blockquote]:border-gold/50 [&_blockquote]:pl-6 [&_blockquote]:italic [&_figcaption]:mt-3 [&_figcaption]:text-center [&_figcaption]:text-[13px] [&_h2]:mt-12 [&_h2]:text-[36px] [&_h2]:text-ivory [&_h3]:text-[28px] [&_h3]:text-ivory [&_img]:rounded-[20px] [&_ol]:list-decimal [&_ol]:pl-6 [&_strong]:text-ivory [&_ul]:list-disc [&_ul]:pl-6"
            />
          </Reveal>
        </div>
      </article>
      <section className="border-t border-line py-28">
        <div className="container-x">
          <h2 className="mb-14 text-[44px] text-ivory">{t("news.related")}</h2>
          <Stagger className="grid gap-12 md:grid-cols-3 md:gap-8">
            {more.map((m) => <RevealItem key={m.slug}><NewsCard post={m} locale={locale} readMore={t("common.readMore")} /></RevealItem>)}
          </Stagger>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
