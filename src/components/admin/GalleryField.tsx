"use client";

import { useRef, useState } from "react";
import { MIN_SIDE, isShort, uploadFile, type Img } from "./ImageField";
import { useConfirm } from "./ui";
import { AdminIcon } from "./icons";

type Pic = NonNullable<Img>;

/** Several photos: grid of cards, ← → to reorder, remove one by one, multi-upload with progress. */
export function GalleryField({ value, onChange, alt, max = 20 }: { value: Pic[]; onChange: (v: Pic[]) => void; alt: string; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const confirm = useConfirm();
  const list = value ?? [];

  async function pick(files: FileList | null) {
    const chosen = Array.from(files ?? []).slice(0, Math.max(0, max - list.length));
    if (!chosen.length) return;
    setErr(null);
    let next = [...list];
    const failed: string[] = [];
    setProgress({ done: 0, total: chosen.length });
    for (const [i, file] of chosen.entries()) {
      try {
        next = [...next, await uploadFile(file, `${alt} — ảnh ${next.length + 2}`)];
        onChange(next);
      } catch {
        failed.push(file.name);
      }
      setProgress({ done: i + 1, total: chosen.length });
    }
    setProgress(null);
    if (input.current) input.current.value = "";
    if (failed.length) setErr(`Không tải được ${failed.length} ảnh (${failed.join(", ")}) — thử ảnh khác hoặc thử lại.`);
  }

  const move = (i: number, d: -1 | 1) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  async function remove(i: number) {
    if (!(await confirm({ title: "Bỏ ảnh này khỏi thư viện?", message: `Ảnh số ${i + 2} sẽ không còn hiện ở trang sản phẩm.\nẢnh chỉ bị xoá hẳn khi bạn bấm Lưu.`, confirm: "Bỏ ảnh", danger: true }))) return;
    onChange(list.filter((_, n) => n !== i));
  }

  return (
    <div className="flex flex-col gap-3">
      {list.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((p, i) => (
            <li key={`${p.id}-${i}`} className="overflow-hidden rounded-admin-card border border-admin-border bg-white">
              <div className="relative aspect-square bg-admin-bg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="" className="absolute inset-0 size-full object-cover" />
                <span className="absolute left-2 top-2 rounded-full bg-black/65 px-2 py-0.5 text-[12px] font-medium text-white">Ảnh {i + 2}</span>
                {isShort(p) && <span className="admin-chip admin-chip-warning absolute bottom-2 left-2">Ảnh nhỏ · {p.width} × {p.height}</span>}
              </div>
              <div className="flex items-center justify-between gap-1 p-1.5">
                <div className="flex gap-1">
                  <button type="button" className="admin-btn admin-btn-ghost !min-w-11 !px-0" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Đưa ảnh ${i + 2} lên trước`} title="Đưa lên trước">
                    <AdminIcon name="up" className="size-4 -rotate-90" />
                  </button>
                  <button type="button" className="admin-btn admin-btn-ghost !min-w-11 !px-0" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label={`Đưa ảnh ${i + 2} ra sau`} title="Đưa ra sau">
                    <AdminIcon name="up" className="size-4 rotate-90" />
                  </button>
                </div>
                <button type="button" className="admin-btn admin-btn-danger !min-w-11 !px-0" onClick={() => remove(i)} aria-label={`Bỏ ảnh ${i + 2}`} title="Bỏ ảnh">
                  <AdminIcon name="trash" className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-admin-card border border-dashed border-admin-border bg-admin-bg p-5 text-center text-[14px] text-admin-muted">
          Chưa có ảnh thêm. Trang sản phẩm chỉ hiện ảnh đại diện.
        </p>
      )}
      {list.some(isShort) && (
        <p role="status" className="rounded-admin bg-admin-warning-soft px-3 py-2 text-[14px] leading-snug text-admin-warning">
          <strong className="block font-semibold">Có ảnh nhỏ, có thể bị mờ trên website</strong>
          Các ảnh có nhãn “Ảnh nhỏ” nên đổi sang ảnh có cạnh dài từ {MIN_SIDE} px trở lên. Bạn vẫn lưu được.
        </p>
      )}
      <input ref={input} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => pick(e.target.files)} aria-label="Chọn nhiều ảnh" />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="admin-btn admin-btn-ghost" onClick={() => input.current?.click()} disabled={!!progress || list.length >= max}>
          {progress ? `Đang tải ${progress.done + (progress.done < progress.total ? 1 : 0)}/${progress.total}…` : <><AdminIcon name="plus" className="size-4" /> Thêm ảnh</>}
        </button>
        <span className="admin-hint">{list.length}/{max} ảnh · chọn được nhiều ảnh cùng lúc · nên dùng ảnh khoảng 2000 px</span>
      </div>
      {err && <span className="admin-error" role="alert">{err}</span>}
    </div>
  );
}
