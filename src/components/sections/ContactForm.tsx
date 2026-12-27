"use client";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Script from "next/script";
import type { Business } from "@/content/types";
import { tr, cn, EASE } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { LegalLink } from "@/components/layout/LegalModal";

const TURNSTILE = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Errors = Partial<Record<"name" | "email" | "message", string>>;

export function ContactForm({ businesses }: { businesses: Business[] }) {
  const t = useTranslations("contact");
  const locale = useLocale();
  const params = useSearchParams();
  const product = params.get("product") ?? "";
  const presetInterest = params.get("interest") ?? "";
  const [errors, setErrors] = useState<Errors>({});
  const sent = params.get("sent");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">(sent === "1" ? "ok" : sent === "0" ? "error" : "idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const data = Object.fromEntries(fd) as Record<string, string>;
    const errs: Errors = {};
    if (!data.name?.trim()) errs.name = t("required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email ?? "")) errs.email = t("invalidEmail");
    if (!data.message?.trim()) errs.message = t("required");
    setErrors(errs);
    if (Object.keys(errs).length) {
      (form.querySelector(`[name="${Object.keys(errs)[0]}"]`) as HTMLElement | null)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, locale }) });
      setStatus(res.ok ? "ok" : "error");
      if (res.ok) form.reset();
    } catch {
      setStatus("error");
    }
  }

  const field = "peer w-full rounded-[14px] border border-line bg-base px-5 pb-3 pt-6 text-[15px] text-ivory outline-none transition-colors duration-300 placeholder-transparent focus:border-gold";

  return (
    <form onSubmit={onSubmit} method="post" action="/api/contact" noValidate className="relative rounded-[28px] border border-line bg-raised/80 p-7 backdrop-blur md:p-12">
      <input type="hidden" name="locale" value={locale} />
      {/* honeypot — hidden from people, tempting for bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <h2 className="text-[36px] text-ivory">{t("title")}</h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Field id="name" label={`${t("name")} *`} error={errors.name}><input id="name" name="name" autoComplete="name" className={field} placeholder=" " aria-invalid={!!errors.name} /></Field>
        <Field id="company" label={t("company")}><input id="company" name="company" autoComplete="organization" className={field} placeholder=" " /></Field>
        <Field id="email" label={`${t("email")} *`} error={errors.email}><input id="email" name="email" type="email" autoComplete="email" className={field} placeholder=" " aria-invalid={!!errors.email} /></Field>
        <Field id="phone" label={t("phone")}><input id="phone" name="phone" type="tel" autoComplete="tel" className={field} placeholder=" " /></Field>
        <Field id="interest" label={t("interest")} className="sm:col-span-2">
          <select id="interest" name="interest" className={cn(field, "appearance-none")} defaultValue={businesses.some((b) => b.slug === presetInterest) ? presetInterest : ""}>
            <option value="">{t("interestPlaceholder")}</option>
            {businesses.map((b) => <option key={b.slug} value={b.slug}>{tr(b.title, locale)}</option>)}
          </select>
          <Icon name="chevron" size={16} className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-gold" />
        </Field>
        <Field id="message" label={`${t("message")} *`} error={errors.message} className="sm:col-span-2">
          <textarea id="message" name="message" rows={5} className={cn(field, "resize-none")} placeholder=" " defaultValue={product ? `${product} — ` : ""} aria-invalid={!!errors.message} />
        </Field>
      </div>
      {TURNSTILE && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
          <div className="cf-turnstile mt-6" data-sitekey={TURNSTILE} data-theme="dark" />
        </>
      )}
      <p className="copy mt-5 text-[13px] leading-6 text-silver/80">{t.rich("consent", { link: (c) => <LegalLink kind="privacy" className="text-gold underline underline-offset-4 hover:text-gold-light">{c}</LegalLink> })}</p>
      <button type="submit" disabled={status === "sending"} className="group relative mt-8 inline-flex min-h-12 min-w-[220px] items-center justify-center gap-3 overflow-hidden rounded-full bg-gold px-8 text-[14px] font-medium text-ink disabled:opacity-60">
        <span className="absolute inset-0 translate-y-full rounded-full bg-gold-light transition-transform duration-500 group-hover:translate-y-0" />
        <span className="relative">{status === "sending" ? t("sending") : t("submit")}</span>
        <Icon name="arrow" size={16} className="relative transition-transform duration-500 group-hover:translate-x-1" />
      </button>
      <AnimatePresence>
        {(status === "ok" || status === "error") && (
          <motion.p role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className={cn("mt-6 flex items-center gap-3 text-[14px]", status === "ok" ? "text-gold" : "text-[#D9645A]")}>
            {status === "ok" && <Icon name="check" size={18} />}
            {status === "ok" ? t("success") : t("error")}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}

function Field({ id, label, error, className, children }: { id: string; label: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <div className="relative">
        {children}
        <label htmlFor={id} className="pointer-events-none absolute left-5 top-2 text-[11px] uppercase tracking-[0.16em] text-gold-muted">{label}</label>
      </div>
      {error && <p className="mt-2 text-[12.5px] text-[#D9645A]">{error}</p>}
    </div>
  );
}
