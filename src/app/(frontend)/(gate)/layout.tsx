import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { SITE_URL } from "@/lib/utils";
import "../globals.css";

const inter = Inter({ subsets: ["latin", "vietnamese"], weight: ["400", "500"], variable: "--font-inter", display: "swap" });

export const viewport: Viewport = { themeColor: "#0C0E1B" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "NOSCOVA GROUP",
  description: "NOSCOVA GROUP — HPO hyperbaric oxygen machines, steel materials, peptides & skin boosters. Choose English or Tiếng Việt.",
  alternates: { canonical: "/", languages: { en: "/en", vi: "/vi", "x-default": "/" } },
  ...(process.env.NOINDEX === "1" && { robots: { index: false, follow: false } }),
  openGraph: { siteName: "NOSCOVA GROUP", type: "website", images: ["/images/hero-wall.webp"] },
};

export default function GateLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
