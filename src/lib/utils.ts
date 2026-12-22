import { clsx, type ClassValue } from "clsx";
import type { L } from "@/content/types";

export const cn = (...v: ClassValue[]) => clsx(v);

export const tr = (l: L, locale: string) => (locale === "vi" ? l.vi : l.en);

export const formatDate = (iso: string, locale: string) =>
  new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { day: "2-digit", month: "short", year: "numeric" });

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://noscova.com";

export const EASE = [0.22, 1, 0.36, 1] as const;
