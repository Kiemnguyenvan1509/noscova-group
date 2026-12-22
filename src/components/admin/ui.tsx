"use client";

import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { ActionResult } from "@/lib/admin/actions";

/* ───────── Spinner ───────── */
export const Spinner = ({ className = "size-4" }: { className?: string }) => (
  <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
    <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/* ───────── Field errors via context ───────── */
const ErrorsContext = createContext<Record<string, string>>({});
export const FormErrorsProvider = ({ errors, children }: { errors: Record<string, string>; children: ReactNode }) => (
  <ErrorsContext value={errors}>{children}</ErrorsContext>
);
export function useFieldError(name?: string) {
  const errors = use(ErrorsContext);
  if (!name) return undefined;
  return errors[name] ?? Object.entries(errors).find(([k]) => k.startsWith(name + "."))?.[1];
}

export function Field({ label, name, hint, required, children, className = "", htmlFor }: {
  label: string; name?: string; hint?: ReactNode; required?: boolean; children: ReactNode; className?: string; htmlFor?: string;
}) {
  const error = useFieldError(name);
  return (
    <div className={`flex flex-col gap-1.5 ${className}`} data-error={error ? "" : undefined}>
      <label className="admin-label" htmlFor={htmlFor}>
        {label}
        {required && <span className="text-admin-danger"> *</span>}
      </label>
      {children}
      {error ? <span className="admin-error">{error}</span> : hint ? <span className="admin-hint">{hint}</span> : null}
    </div>
  );
}

export const Counter = ({ value, max }: { value: string; max: number }) => (
  <span className={value.length > max ? "font-semibold text-admin-danger" : ""}>{value.length}/{max} ký tự</span>
);

/* ───────── Section card ───────── */
export function Section({ title, description, actions, children }: { title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="admin-card flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-[18px] font-semibold">{title}</h2>
          {description && <p className="admin-hint max-w-2xl">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

/* ───────── Page header ───────── */
export function PageHeader({ title, description, back, actions }: { title: string; description?: string; back?: { href: string; label: string }; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-3">
      {back && (
        <a href={back.href} className="inline-flex min-h-11 w-fit items-center gap-1 text-[15px] font-medium text-admin-muted hover:text-admin-primary">
          ‹ {back.label}
        </a>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-3xl flex-col gap-1.5">
          <h1 className="text-[26px] leading-tight font-bold sm:text-[30px]">{title}</h1>
          {description && <p className="text-[15px] text-admin-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/* ───────── Toggle with description ───────── */
export function Toggle({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-11 w-full items-start gap-3 rounded-admin border border-admin-border bg-admin-surface p-3 text-left transition-colors hover:border-admin-primary disabled:opacity-60"
    >
      <span className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-admin-success" : "bg-admin-border"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5.5" : "translate-x-0.5"}`} />
      </span>
      <span className="flex flex-col">
        <span className="text-[15px] font-semibold">{label} — <span className={checked ? "text-admin-success" : "text-admin-muted"}>{checked ? "Đang bật" : "Đang tắt"}</span></span>
        {description && <span className="admin-hint">{description}</span>}
      </span>
    </button>
  );
}

/* ───────── Confirm dialog (no window.confirm) ───────── */
type ConfirmOpts = { title: string; message: string; confirm: string; danger?: boolean };
const ConfirmContext = createContext<(o: ConfirmOpts) => Promise<boolean>>(async () => false);
export const useConfirm = () => use(ConfirmContext);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const ref = useRef<HTMLButtonElement>(null);
  const ask = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setState({ ...o, resolve })), []);
  const close = (v: boolean) => { state?.resolve(v); setState(null); };
  useEffect(() => {
    if (!state) return;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  return (
    <ConfirmContext value={ask}>
      {children}
      {state && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onClick={() => close(false)}>
          <div className="admin-card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 id="confirm-title" className="text-[18px] font-semibold">{state.title}</h2>
            <p className="mt-2 whitespace-pre-line text-[15px] text-admin-muted">{state.message}</p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => close(false)}>Huỷ</button>
              <button ref={ref} type="button" className={`admin-btn ${state.danger ? "admin-btn-danger !border-admin-danger" : "admin-btn-primary"}`} onClick={() => close(true)}>
                {state.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext>
  );
}

/* ───────── Toast for list actions ───────── */
export function Toast({ status, onDone }: { status: { type: "ok" | "error"; text: string } | null; onDone: () => void }) {
  useEffect(() => {
    if (!status) return;
    const t = setTimeout(onDone, 5000);
    return () => clearTimeout(t);
  }, [status, onDone]);
  if (!status) return null;
  return (
    <div role="status" className={`fixed right-4 bottom-4 left-4 z-40 mx-auto max-w-md rounded-admin px-4 py-3 text-[15px] font-medium shadow-admin-card sm:left-auto ${status.type === "ok" ? "bg-admin-success text-white" : "bg-admin-danger text-white"}`}>
      {status.text}
    </div>
  );
}

/* ───────── useSaver + SaveBar (admin-ui-design) ───────── */
class SessionExpiredError extends Error {}

export function describeSaveError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err ?? "");
  if (typeof navigator !== "undefined" && !navigator.onLine) return "Mất kết nối mạng — kiểm tra mạng rồi bấm Lưu lại (nội dung vẫn còn trên trang)";
  if (/server action|failed-to-find/i.test(message)) return "Website vừa được cập nhật — sao chép phần vừa sửa, tải lại trang (F5) rồi lưu lại";
  if (/NEXT_REDIRECT/i.test(message)) return "Phiên đăng nhập đã hết hạn — sao chép phần vừa sửa, đăng nhập lại rồi lưu lại";
  if (err instanceof TypeError && /fetch|network|load failed/i.test(message)) return "Không kết nối được máy chủ (website có thể đang khởi động lại) — đợi vài giây rồi bấm Lưu lại";
  const digest = err && typeof err === "object" && "digest" in err ? String((err as { digest: unknown }).digest) : "";
  return `Máy chủ gặp lỗi khi lưu${digest ? ` (mã lỗi ${digest})` : ""} — tải lại trang rồi thử lại; nếu vẫn lỗi, gửi mã này cho kỹ thuật`;
}

export function useSaver<T>(initial: T) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save<R>(action: (v: T) => Promise<ActionResult<R>>) {
    setPending(true);
    setStatus(null);
    try {
      const res = await action(value);
      if (!res) throw new SessionExpiredError();
      if (res.ok) {
        setErrors({});
        setSaved(value);
        setStatus({ type: "ok", text: res.message ?? "Đã lưu" });
      } else {
        setErrors(res.fieldErrors ?? {});
        setStatus({ type: "error", text: res.error });
        requestAnimationFrame(() => document.querySelector("[data-error]")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      }
      return res;
    } catch (err) {
      console.error("[admin] Lưu thất bại:", err);
      const error = err instanceof SessionExpiredError ? "Phiên đăng nhập đã hết hạn — sao chép phần vừa sửa, đăng nhập lại rồi lưu lại" : describeSaveError(err);
      setStatus({ type: "error", text: error });
      return { ok: false as const, error };
    } finally {
      setPending(false);
    }
  }
  const reset = (next: T) => { setValue(next); setSaved(next); };
  return { value, setValue, errors, setErrors, status, setStatus, pending, dirty, save, reset };
}

export function SaveBar({ children, pending, dirty, status }: { children: ReactNode; pending: boolean; dirty: boolean; status: { type: "ok" | "error"; text: string } | null }) {
  // a fresh edit makes the previous "Đã lưu" message stale
  if (dirty && status?.type === "ok") status = null;
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-admin-border bg-admin-bg/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
      <div className="flex flex-wrap items-center gap-3">
        {children}
        <span role="status" className={`text-[14px] ${status?.type === "error" ? "font-medium text-admin-danger" : status ? "font-medium text-admin-success" : "text-admin-muted"}`}>
          {pending ? "" : status ? status.text : dirty ? "● Có thay đổi chưa lưu" : ""}
        </span>
      </div>
    </div>
  );
}
