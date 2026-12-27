import { Icon } from "@/components/ui/Icon";

/** Quiet disclaimer box (usage / regulatory notes managed in the CMS per business). */
export function Notice({ title, text, className = "" }: { title: string; text: string; className?: string }) {
  return (
    <aside role="note" className={`flex gap-4 rounded-[18px] border border-gold/25 bg-raised/60 p-6 ${className}`}>
      <Icon name="shield" size={20} className="mt-0.5 shrink-0 text-gold" />
      <div>
        <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-gold">{title}</p>
        <p className="copy mt-2 text-[14px] leading-7 text-silver">{text}</p>
      </div>
    </aside>
  );
}
