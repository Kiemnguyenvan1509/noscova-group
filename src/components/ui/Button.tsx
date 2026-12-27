import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";
import type { ComponentProps } from "react";

type Variant = "primary" | "outline" | "dark";
type Href = ComponentProps<typeof Link>["href"];

const base =
  "group relative inline-flex min-h-12 min-w-[220px] items-center justify-center gap-3 overflow-hidden rounded-full px-7 text-[14px] font-medium tracking-wide transition-colors duration-500";
const styles: Record<Variant, string> = {
  primary: "bg-gold text-ink",
  outline: "border border-gold/60 text-gold hover:text-ink",
  dark: "bg-ink text-ivory hover:text-ink",
};
const fill: Record<Variant, string> = {
  primary: "bg-gold-light",
  outline: "bg-gold",
  dark: "bg-gold",
};

/** Pill button with a soft fill that rises from below on hover. The minimum width keeps it the same size in both languages. */
export function Button({ href, children, variant = "primary", className, arrow = false }: { href: Href; children: React.ReactNode; variant?: Variant; className?: string; arrow?: boolean }) {
  return (
    <Link href={href} className={cn(base, styles[variant], className)}>
      <span className={cn("absolute inset-0 translate-y-full rounded-full transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0", fill[variant])} />
      <span className="relative">{children}</span>
      {arrow && <Icon name="arrow" size={16} className="relative transition-transform duration-500 group-hover:translate-x-1" />}
    </Link>
  );
}

/** Text link with a line-arrow that extends on hover. */
export function ArrowLink({ href, children, className, light = false }: { href: Href; children: React.ReactNode; className?: string; light?: boolean }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-4 text-[13px] font-medium uppercase tracking-[0.2em]", light ? "text-ink" : "text-gold", className)}>
      <span>{children}</span>
      <span className="relative flex h-px w-10 items-center bg-current transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:w-16">
        <span className="absolute right-0 h-2 w-2 translate-x-[1px] rotate-45 border-r border-t border-current" />
      </span>
    </Link>
  );
}

/** Circle-with-line link (architectural reference style). */
export function CircleLink({ href, children, className }: { href: Href; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-5 text-[12px] font-medium uppercase tracking-[0.24em] text-ivory", className)}>
      <span>{children}</span>
      <span className="relative flex items-center">
        <span className="h-px w-8 bg-gold transition-all duration-500 group-hover:w-12" />
        <span className="grid h-10 w-10 place-items-center rounded-full border border-gold/60 transition-all duration-500 group-hover:scale-110 group-hover:border-gold">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
        </span>
      </span>
    </Link>
  );
}
