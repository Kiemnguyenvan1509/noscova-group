"use client";
import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Product } from "@/content/types";
import { cn, tr } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ProductGallery } from "./ProductGallery";

type Choice = {
  product: Product;
  photos: string[];
  photo: number;
  setPhoto: (n: number) => void;
  variant: number | null;
  setVariant: (n: number) => void;
  color: number | null;
  setColor: (n: number) => void;
};

const ChoiceContext = createContext<Choice | null>(null);
const useChoice = () => {
  const c = use(ChoiceContext);
  if (!c) throw new Error("ProductChoice parts must be inside <ProductChoice>");
  return c;
};

/** Shares the chosen version and colour between the photos, the options and the quote button. Nothing is chosen at first, so a quote request only names what the visitor picked. */
export function ProductChoice({ product, children }: { product: Product; children: ReactNode }) {
  const [photo, setPhoto] = useState(0);
  const [variant, setVariantIndex] = useState<number | null>(null);
  const [color, setColorIndex] = useState<number | null>(null);
  // version and colour photos that are not in the gallery yet are added at the end
  const photos = useMemo(
    () => [...new Set([product.image, ...(product.gallery ?? []), ...[...(product.variants ?? []), ...(product.colors ?? [])].map((o) => o.image ?? "")].filter(Boolean))],
    [product],
  );
  const showPhoto = (src = "") => {
    const at = photos.indexOf(src);
    if (at >= 0) setPhoto(at);
  };
  const setVariant = (n: number) => { setVariantIndex(n); showPhoto(product.variants?.[n]?.image); };
  const setColor = (n: number) => { setColorIndex(n); showPhoto(product.colors?.[n]?.image); };
  return <ChoiceContext value={{ product, photos, photo, setPhoto, variant, setVariant, color, setColor }}>{children}</ChoiceContext>;
}

export function ChoiceGallery() {
  const { product, photos, photo, setPhoto } = useChoice();
  return <ProductGallery images={photos} alt={product.name} index={photo} onIndex={setPhoto} />;
}

const legend = "text-[13px] font-medium uppercase tracking-[0.24em] text-gold";
const option =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-full border border-line px-5 text-[14px] text-silver transition-colors duration-300 hover:border-gold/60 hover:text-ivory has-checked:border-gold has-checked:bg-gold/10 has-checked:text-ivory has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold";

export function ChoiceOptions({ className }: { className?: string }) {
  const t = useTranslations("products");
  const locale = useLocale();
  const { product, variant, setVariant, color, setColor } = useChoice();
  const variants = product.variants ?? [];
  const colors = product.colors ?? [];
  if (!variants.length && !colors.length) return null;
  return (
    <div className={cn("grid gap-8", className)}>
      {variants.length > 0 && (
        <fieldset>
          <legend className={legend}>{t("version")}</legend>
          <div className="mt-4 flex flex-wrap gap-3">
            {variants.map((v, n) => (
              <label key={n} className={option}>
                <input type="radio" name="variant" className="sr-only" checked={variant === n} onChange={() => setVariant(n)} />
                {tr(v.name, locale)}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {colors.length > 0 && (
        <fieldset>
          <legend className={legend}>{t("color")}</legend>
          <div className="mt-4 flex flex-wrap gap-3">
            {colors.map((c, n) => (
              <label key={n} className={cn(option, "pl-3")}>
                <input type="radio" name="color" className="sr-only" checked={color === n} onChange={() => setColor(n)} />
                <span aria-hidden className="h-6 w-6 rounded-full border border-ivory/35" style={{ backgroundColor: c.hex }} />
                {tr(c.name, locale)}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}

/** Quote button: carries the chosen version and colour into the contact form. */
export function ChoiceEnquire() {
  const t = useTranslations("products");
  const locale = useLocale();
  const { product, variant, color } = useChoice();
  const picked = [
    variant === null ? "" : tr(product.variants![variant].name, locale),
    color === null ? "" : tr(product.colors![color].name, locale),
  ].filter(Boolean);
  const name = picked.length ? `${product.name} (${picked.join(", ")})` : product.name;
  return <Button href={{ pathname: "/contact", query: { product: name, interest: product.business } }} arrow>{t("enquire")}</Button>;
}
