"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/lib/admin/actions";
import { Spinner } from "./ui";

export function LoginForm({ reason }: { reason?: string }) {
  const [state, action, pending] = useActionState(loginAction, {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="flex flex-col gap-4">
      {reason === "het-phien" && !state?.error && (
        <p role="status" className="rounded-admin bg-admin-warning-soft p-3 text-[14px] font-medium text-admin-warning">Phiên đăng nhập đã hết hạn — vui lòng đăng nhập lại.</p>
      )}
      {state?.error && <p role="alert" className="rounded-admin bg-admin-danger-soft p-3 text-[14px] font-medium text-admin-danger">{state.error}</p>}
      <label className="flex flex-col gap-1.5">
        <span className="admin-label">Email</span>
        <input name="email" type="email" autoComplete="username" required className="admin-input" placeholder="ten@congty.com" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="admin-label">Mật khẩu</span>
        <span className="relative">
          <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="admin-input pr-24" />
          <button type="button" className="absolute top-1/2 right-1 min-h-10 -translate-y-1/2 rounded-admin px-3 text-[14px] font-semibold text-admin-primary hover:bg-admin-bg" onClick={() => setShow((v) => !v)} aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}>
            {show ? "Ẩn" : "Hiện"}
          </button>
        </span>
      </label>
      <button type="submit" className="admin-btn admin-btn-primary mt-2 w-full" disabled={pending}>
        {pending && <Spinner />}{pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
    </form>
  );
}
