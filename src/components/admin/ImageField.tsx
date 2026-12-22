"use client";

import { useRef, useState } from "react";
import { uploadImageAction } from "@/lib/admin/actions";
import { Spinner, useFieldError } from "./ui";

export type Img = { id: number | string; url: string } | null;

/** Resize in the browser before upload (phone photos 5–10 MB → ~1 MB). */
async function shrink(file: File, maxSide = 2400): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 3_000_000) return file;
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return (await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.88))) ?? file;
  } catch {
    return file;
  }
}

export async function uploadFile(file: File, alt: string): Promise<{ id: number | string; url: string }> {
  const blob = await shrink(file);
  const fd = new FormData();
  const name = file.name.replace(/\.[^.]+$/, "") + (blob === file ? file.name.slice(file.name.lastIndexOf(".")) : ".jpg");
  fd.append("file", new File([blob], name, { type: blob.type || file.type }));
  fd.append("alt", alt);
  const res = await uploadImageAction(fd);
  if (!res?.ok || !res.data) throw new Error(res && !res.ok ? res.error : "Không tải được ảnh");
  return res.data;
}

export function ImageField({
  value, onChange, name, aspect = "aspect-[4/3]", aspectLabel, removable = false, alt,
}: { value: Img; onChange: (v: Img) => void; name?: string; aspect?: string; aspectLabel?: string; removable?: boolean; alt: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const fieldError = useFieldError(name);

  async function pick(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      onChange(await uploadFile(file, alt));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Không tải được ảnh");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className={`flex flex-col gap-2 ${fieldError ? "[&>div:first-child]:border-admin-danger" : ""}`}>
      <div className={`relative w-full max-w-sm overflow-hidden rounded-admin-card border border-dashed border-admin-border bg-admin-bg ${aspect}`}>
        {value?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value.url} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="absolute inset-0 grid place-items-center px-4 text-center text-[14px] text-admin-muted">Chưa có ảnh</span>
        )}
        {busy && <div className="absolute inset-0 grid place-items-center bg-white/70"><Spinner className="size-6" /></div>}
      </div>
      {aspectLabel && <span className="admin-hint">Khuyên dùng: {aspectLabel}. Ảnh lớn sẽ tự thu nhỏ khi tải lên.</span>}
      <input ref={input} type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files)} aria-label="Chọn ảnh" />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="admin-btn admin-btn-ghost" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? "Đang tải ảnh…" : value ? "Đổi ảnh" : "Chọn ảnh"}
        </button>
        {removable && value && !busy && (
          <button type="button" className="admin-btn admin-btn-danger" onClick={() => onChange(null)}>Xoá ảnh</button>
        )}
      </div>
      {err && <span className="admin-error">{err}</span>}
    </div>
  );
}
