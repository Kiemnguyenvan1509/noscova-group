import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/sections/PageHero";
import { NewsList } from "@/components/sections/NewsList";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { getPosts } from "@/lib/cms";
import { formatDate, tr } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const vi = locale === "vi";
  return pageMeta(locale, "/news", vi ? "Tin tức" : "News", vi ? "Tin tức, sự kiện và hoạt động của NOSCOVA GROUP." : "News, events and activities from NOSCOVA GROUP.");
}

export default async function NewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const vi = locale === "vi";
  const posts = await getPosts();
  const f = posts.find((p) => p.featured) ?? posts[0];
  return (
    <>
      <PageHero
        crumbs={[{ label: vi ? "Trang chủ" : "Home", href: "/" }, { label: vi ? "Tin tức" : "News" }]}
        ghost={vi ? "TIN TỨC" : "STORIES"}
        eyebrow={vi ? "Tin tức & Hoạt động" : "News & activities"}
        title={vi ? "Câu chuyện từ Noscova." : "Stories from Noscova."}
        text={vi ? "Tin công ty, ra mắt sản phẩm, sự kiện và góc nhìn từ các lĩnh vực của chúng tôi." : "Company news, product launches, events and insights from across our businesses."}
      />
      {f && <section className="pb-24">
        <div className="container-x">
          <Reveal>
            <Link href={`/news/${f.slug}`} className="group grid items-center gap-10 overflow-hidden rounded-[28px] border border-line bg-raised/60 p-4 md:grid-cols-[1.3fr_1fr] md:p-5">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[22px]">
                <Image src={f.image} alt="" fill priority sizes="60vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-105" />
              </div>
              <div className="p-4 md:pr-10">
                <p className="eyebrow !text-gold">{t("news.featured")} · {tr(f.category, locale)} · {formatDate(f.date, locale)}</p>
                <h2 className="mt-5 text-[clamp(30px,3.4vw,46px)] leading-[1.1] text-ivory group-hover:text-gold">{tr(f.title, locale)}</h2>
                <p className="mt-5 text-[16px] leading-7 text-silver">{tr(f.excerpt, locale)}</p>
                <span className="mt-8 inline-flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.2em] text-gold">{t("common.readMore")}<span className="h-px w-8 bg-gold transition-all duration-500 group-hover:w-14" /></span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>}
      <section className="pb-32">
        <div className="container-x"><NewsList posts={posts} /></div>
      </section>
      <section className="spotlight-center border-t border-line py-28 text-center">
        <div className="container-x">
          <p className="eyebrow mb-6">{vi ? "Cập nhật" : "Stay informed"}</p>
          <h2 className="text-[clamp(36px,4.5vw,60px)] text-gold">{vi ? "Đăng ký nhận tin từ Noscova." : "Subscribe to Noscova insights."}</h2>
          <div className="mt-10"><Button href="/contact" variant="outline">{vi ? "Liên hệ để đăng ký" : "Get in touch"}</Button></div>
        </div>
      </section>
    </>
  );
}
