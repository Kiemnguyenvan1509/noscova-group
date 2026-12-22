"use client";

import { useState } from "react";
import { deleteForeverAction, restoreDocAction } from "@/lib/admin/actions";
import { Spinner, Toast, useConfirm } from "./ui";

export type TrashItem = { id: string; slug: string; noun: string; name: string; image: string; deletedAt: string };

const daysLeft = (d: string) => Math.max(0, 30 - Math.floor((Date.now() - new Date(d).getTime()) / 86_400_000));

export function TrashList({ items: initial }: { items: TrashItem[] }) {
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const confirm = useConfirm();
  const key = (i: TrashItem) => `${i.slug}:${i.id}`;

  async function restore(i: TrashItem) {
    setBusy(key(i));
    const r = await restoreDocAction(i.slug, i.id).catch(() => null);
    setBusy(null);
    if (r?.ok) { setItems((x) => x.filter((y) => key(y) !== key(i))); setToast({ type: "ok", text: `Đã khôi phục “${i.name}”` }); }
    else setToast({ type: "error", text: r && !r.ok ? r.error : "Không kết nối được máy chủ" });
  }
  async function remove(i: TrashItem) {
    if (!(await confirm({ title: "Xoá vĩnh viễn?", message: `Xoá VĨNH VIỄN “${i.name}” và ảnh không còn dùng ở nơi khác?\nKhông thể khôi phục.`, confirm: "Xoá vĩnh viễn", danger: true }))) return;
    setBusy(key(i));
    const r = await deleteForeverAction(i.slug, i.id).catch(() => null);
    setBusy(null);
    if (r?.ok) { setItems((x) => x.filter((y) => key(y) !== key(i))); setToast({ type: "ok", text: `Đã xoá vĩnh viễn “${i.name}”` }); }
    else setToast({ type: "error", text: r && !r.ok ? r.error : "Không kết nối được máy chủ" });
  }

  if (!items.length) return <p className="admin-card text-center text-admin-muted">Thùng rác trống.</p>;
  return (
    <>
      <ul className="flex flex-col gap-2">
        {items.map((i) => (
          <li key={key(i)} className="admin-card flex flex-wrap items-center gap-3 !p-3">
            <span className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-admin bg-admin-bg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {i.image && <img src={i.image} alt="" className="absolute inset-0 size-full object-cover opacity-70" />}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="line-clamp-2 font-semibold">{i.name}</span>
              <span className="text-[13px] text-admin-muted"><span className="admin-chip admin-chip-neutral capitalize">{i.noun}</span> · còn {daysLeft(i.deletedAt)} ngày trước khi xoá hẳn</span>
            </span>
            <span className="flex gap-2">
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => restore(i)} disabled={busy === key(i)}>
                {busy === key(i) ? <Spinner /> : null} Khôi phục
              </button>
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => remove(i)} disabled={busy === key(i)}>Xoá hẳn</button>
            </span>
          </li>
        ))}
      </ul>
      <Toast status={toast} onDone={() => setToast(null)} />
    </>
  );
}
