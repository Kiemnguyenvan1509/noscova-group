"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { changePasswordAction, createUserAction, deleteUserAction } from "@/lib/admin/actions";
import { Field, FormErrorsProvider, Section, SaveBar, Spinner, Toast, useConfirm, useSaver } from "./ui";

type U = { id: string; name: string; email: string; role: string; me: boolean };

export function Accounts({ users }: { users: U[] }) {
  const router = useRouter();
  const confirm = useConfirm();
  const blank = { name: "", email: "", password: "", role: "editor" };
  const s = useSaver(blank);
  const [toast, setToast] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-5">
      <Section title="Danh sách tài khoản" description="Quản trị: toàn quyền. Biên tập: sửa nội dung website, không vào được Cài đặt và Tài khoản.">
        <ul className="flex flex-col divide-y divide-admin-border">
          {users.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{u.name}{u.me && <span className="admin-chip admin-chip-primary ml-2">Bạn</span>}</span>
                <span className="text-[13px] text-admin-muted">{u.email}</span>
              </span>
              <span className={`admin-chip ${u.role === "admin" ? "admin-chip-primary" : "admin-chip-neutral"}`}>{u.role === "admin" ? "Quản trị" : "Biên tập"}</span>
              {!u.me && (
                <button type="button" className="admin-btn admin-btn-danger" disabled={busy === u.id} onClick={async () => {
                  if (!(await confirm({ title: "Xoá tài khoản?", message: `Xoá tài khoản “${u.name}” (${u.email})?\nNgười này sẽ không đăng nhập được nữa.`, confirm: "Xoá tài khoản", danger: true }))) return;
                  setBusy(u.id);
                  const r = await deleteUserAction(u.id);
                  setBusy(null);
                  setToast(r.ok ? { type: "ok", text: r.message ?? "Đã xoá" } : { type: "error", text: r.error });
                  if (r.ok) router.refresh();
                }}>{busy === u.id ? <Spinner /> : null} Xoá</button>
              )}
            </li>
          ))}
        </ul>
      </Section>
      <FormErrorsProvider errors={s.errors}>
        <Section title="Thêm tài khoản" description="Gửi email và mật khẩu cho người mới; họ có thể tự đổi mật khẩu sau khi đăng nhập.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Họ tên" name="name" required htmlFor="u-name"><input id="u-name" className="admin-input" value={s.value.name} onChange={(e) => s.setValue((p) => ({ ...p, name: e.target.value }))} /></Field>
            <Field label="Email" name="email" required htmlFor="u-email"><input id="u-email" type="email" className="admin-input" value={s.value.email} onChange={(e) => s.setValue((p) => ({ ...p, email: e.target.value }))} /></Field>
            <Field label="Mật khẩu" name="password" required hint="Tối thiểu 8 ký tự." htmlFor="u-pass"><input id="u-pass" type="text" autoComplete="new-password" className="admin-input" value={s.value.password} onChange={(e) => s.setValue((p) => ({ ...p, password: e.target.value }))} /></Field>
            <Field label="Vai trò" name="role" htmlFor="u-role">
              <select id="u-role" className="admin-input" value={s.value.role} onChange={(e) => s.setValue((p) => ({ ...p, role: e.target.value }))}>
                <option value="editor">Biên tập — chỉ sửa nội dung</option>
                <option value="admin">Quản trị — toàn quyền</option>
              </select>
            </Field>
          </div>
        </Section>
        <SaveBar pending={s.pending} dirty={s.dirty} status={s.status}>
          <button type="button" className="admin-btn admin-btn-primary min-w-40" disabled={s.pending} onClick={async () => {
            const r = await s.save(createUserAction);
            if (r.ok) { s.reset(blank); router.refresh(); }
          }}>{s.pending && <Spinner />}{s.pending ? "Đang thêm…" : "Thêm tài khoản"}</button>
        </SaveBar>
      </FormErrorsProvider>
      <Toast status={toast} onDone={() => setToast(null)} />
    </div>
  );
}

export function ChangePassword() {
  const blank = { current: "", next: "" };
  const s = useSaver(blank);
  return (
    <FormErrorsProvider errors={s.errors}>
      <Section title="Đổi mật khẩu" description="Dùng mật khẩu dài, khó đoán và không dùng chung với tài khoản khác.">
        <div className="grid max-w-md gap-4">
          <Field label="Mật khẩu hiện tại" name="current" required htmlFor="p-cur"><input id="p-cur" type="password" autoComplete="current-password" className="admin-input" value={s.value.current} onChange={(e) => s.setValue((p) => ({ ...p, current: e.target.value }))} /></Field>
          <Field label="Mật khẩu mới" name="next" required hint="Tối thiểu 8 ký tự." htmlFor="p-new"><input id="p-new" type="password" autoComplete="new-password" className="admin-input" value={s.value.next} onChange={(e) => s.setValue((p) => ({ ...p, next: e.target.value }))} /></Field>
        </div>
      </Section>
      <SaveBar pending={s.pending} dirty={s.dirty} status={s.status}>
        <button type="button" className="admin-btn admin-btn-primary min-w-40" disabled={s.pending} onClick={async () => { const r = await s.save(changePasswordAction); if (r.ok) s.reset(blank); }}>
          {s.pending && <Spinner />}{s.pending ? "Đang đổi…" : "Đổi mật khẩu"}
        </button>
      </SaveBar>
    </FormErrorsProvider>
  );
}
