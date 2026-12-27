"use client";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type { Post } from "@/content/types";
import { tr, cn, EASE } from "@/lib/utils";
import { NewsCard } from "./Cards";
import { Icon } from "@/components/ui/Icon";

export function NewsList({ posts }: { posts: Post[] }) {
  const locale = useLocale();
  const t = useTranslations();
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const cats = useMemo(() => Array.from(new Set(posts.map((p) => p.category.en))), [posts]);
  const list = posts.filter((p) => (cat === "all" || p.category.en === cat) && tr(p.title, locale).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="mb-14 flex flex-col justify-between gap-6 border-b border-line pb-8 md:flex-row md:items-center">
        <div className="grid grid-cols-2 gap-3 md:flex md:flex-wrap">
          {["all", ...cats].map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={cn("relative min-h-11 rounded-full border px-3 leading-tight md:min-w-[128px] md:px-6 text-[13px] transition-colors duration-500", cat === c ? "border-gold text-ink" : "border-line text-silver hover:text-ivory")}>
              {cat === c && <motion.span layoutId="newspill" className="absolute inset-0 rounded-full bg-gold" transition={{ duration: 0.6, ease: EASE }} />}
              <span className="relative">{c === "all" ? t("news.all") : tr(posts.find((p) => p.category.en === c)!.category, locale)}</span>
            </button>
          ))}
        </div>
        <label className="flex min-h-11 w-full items-center gap-3 rounded-full border border-line px-5 text-silver focus-within:border-gold md:w-72">
          <Icon name="search" size={16} />
          <span className="sr-only">Search</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={locale === "vi" ? "Tìm tin tức" : "Search news"} className="w-full bg-transparent text-[14px] text-ivory outline-none placeholder:text-silver/60" />
        </label>
      </div>
      <motion.div layout className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.div key={p.slug} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EASE }}>
              <NewsCard post={p} locale={locale} readMore={t("common.readMore")} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
