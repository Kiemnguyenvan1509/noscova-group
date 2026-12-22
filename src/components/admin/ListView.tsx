"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { findCollection, normalize } from "@/lib/admin/schema";
import { quickToggleAction } from "@/lib/admin/actions";
import { AdminIcon } from "./icons";
import { Spinner, Toast } from "./ui";

export type Row = { id: number | string; title: string; image: string; status?: "published" | "draft"; featured?: boolean; filter?: string; sub: string; updatedAt: string };

const fmt = (d: string) => new Date(d).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

export function ListView({ collectionKey, rows: initialRows }: { collectionKey: string; rows: Row[] }) {
  const def = findCollection(collectionKey)!;
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [, start] = useTransition();

  const visible = useMemo(() => {
    const q = normalize(query);
    return rows.filter((r) => (!cat || r.filter === cat) && (!status || r.status === status) && (!q || normalize(`${r.title} ${r.sub}`).includes(q)));
  }, [rows, query, cat, status]);

  function toggleFeatured(r: Row) {
    const key = String(r.id);
    setBusy(key);
    start(async () => {
      try {
        const res = await quickToggleAction(def.key, key, "featured", !r.featured);
        if (res?.ok) {
          setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, featured: !r.featured } : x)));
          setToast({ type: "ok", text: !r.featured ? `Đã đánh dấu nổi bật “${r.title}”` : `Đã bỏ nổi bật “${r.title}”` });
        } else setToast({ type: "error", text: res && !res.ok ? res.error : "Phiên đăng nhập đã hết hạn — đăng nhập lại" });
      } catch {
        setToast({ type: "error", text: "Không kết nối được máy chủ — thử lại" });
      } finally {
        setBusy(null);
      }
    });
  }

  const hasFeatured = rows.some((r) => r.featured !== undefined);

  return (
    <div className="flex flex-col gap-4">
      <div className="admin-card flex flex-col gap-3 !p-3 sm:flex-row sm:items-center sm:!p-4">
        <label className="relative flex-1">
          <span className="sr-only">Tìm {def.noun}</span>
          <AdminIcon name="search" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-admin-muted" />
          <input className="admin-input pl-10" placeholder={`Tìm ${def.noun}… (gõ không dấu cũng được)`} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        {def.filter && (
          <select className="admin-input sm:w-52" value={cat} onChange={(e) => setCat(e.target.value)} aria-label={def.filter.label}>
            <option value="">Tất cả {def.filter.label.toLowerCase()}</option>
            {def.filter.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )}
        {def.drafts && (
          <select className="admin-input sm:w-44" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Trạng thái">
            <option value="">Mọi trạng thái</option>
            <option value="published">Đã đăng</option>
            <option value="draft">Nháp</option>
          </select>
        )}
      </div>

      <p className="text-[14px] text-admin-muted">{visible.length} / {rows.length} {def.noun}</p>

      {visible.length === 0 ? (
        <p className="admin-card text-center text-[15px] text-admin-muted">
          {rows.length === 0 ? <>Chưa có {def.noun} nào. Bấm “Thêm {def.noun}” để bắt đầu.</> : <>Không có {def.noun} phù hợp bộ lọc.</>}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((r) => (
            <li key={r.id} className="admin-card flex items-center gap-3 !p-3 transition-shadow hover:shadow-lg">
              <Link href={`/admin/${def.key}/${r.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                {def.imageField && (
                  <span className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-admin bg-admin-bg sm:w-24">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.image ? <img src={r.image} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" /> : <span className="absolute inset-0 grid place-items-center text-[11px] text-admin-muted">Chưa có ảnh</span>}
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="line-clamp-2 text-[16px] font-semibold">{r.title}</span>
                  <span className="flex flex-wrap items-center gap-2 text-[13px] text-admin-muted">
                    {r.status && <span className={`admin-chip ${r.status === "published" ? "admin-chip-success" : "admin-chip-warning"}`}>{r.status === "published" ? "Đã đăng" : "Nháp"}</span>}
                    {r.featured && <span className="admin-chip admin-chip-primary">★ Nổi bật</span>}
                    {r.sub && <span className="line-clamp-1">{r.sub}</span>}
                    <span>· Sửa {fmt(r.updatedAt)}</span>
                  </span>
                </span>
              </Link>
              {hasFeatured && (
                <button
                  type="button"
                  onClick={() => toggleFeatured(r)}
                  disabled={busy === String(r.id)}
                  className={`admin-btn !px-3 ${r.featured ? "admin-btn-primary" : "admin-btn-ghost"}`}
                  aria-label={r.featured ? `Bỏ nổi bật ${r.title}` : `Đánh dấu nổi bật ${r.title}`}
                  title={r.featured ? "Bỏ nổi bật" : "Đánh dấu nổi bật"}
                >
                  {busy === String(r.id) ? <Spinner /> : <AdminIcon name="star" className="size-5" />}
                  <span className="hidden md:inline">{r.featured ? "Nổi bật" : "Đặt nổi bật"}</span>
                </button>
              )}
              <Link href={`/admin/${def.key}/${r.id}`} className="admin-btn admin-btn-ghost hidden sm:inline-flex">Sửa</Link>
            </li>
          ))}
        </ul>
      )}
      <Toast status={toast} onDone={() => setToast(null)} />
    </div>
  );
}
