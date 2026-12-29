"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { logoutAction } from "@/lib/admin/actions";
import { AdminIcon, type AdminIconName } from "./icons";
import { ConfirmProvider, Spinner } from "./ui";

type NavItem = { href: string; label: string; icon: AdminIconName; badge?: number; adminOnly?: boolean };

const IDLE_MIN = 30;

function IdleGuard() {
  const [left, setLeft] = useState<number | null>(null);
  const last = useRef(0);
  useEffect(() => {
    last.current = Date.now();
    const KEY = "nv-admin-last";
    const bump = () => { last.current = Date.now(); localStorage.setItem(KEY, String(last.current)); setLeft(null); };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const t = setInterval(() => {
      const shared = Number(localStorage.getItem(KEY) || 0);
      const lastAt = Math.max(last.current, shared);
      const remain = IDLE_MIN * 60 - Math.floor((Date.now() - lastAt) / 1000);
      if (remain <= 0) logoutAction("het-phien");
      else setLeft(remain <= 60 ? remain : null);
    }, 1000);
    return () => { events.forEach((e) => window.removeEventListener(e, bump)); clearInterval(t); };
  }, []);
  if (left === null) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="alertdialog" aria-labelledby="idle-title">
      <div className="admin-card w-full max-w-sm text-center">
        <h2 id="idle-title" className="text-[18px] font-semibold">Bạn còn ở đó không?</h2>
        <p className="mt-2 text-admin-muted">Để bảo mật, phiên sẽ tự đăng xuất sau <strong className="text-admin-text">{left} giây</strong> nếu không thao tác.</p>
        <button type="button" className="admin-btn admin-btn-primary mt-5 w-full" onClick={() => { localStorage.setItem("nv-admin-last", String(Date.now())); setLeft(null); }}>
          Tôi vẫn đang làm việc
        </button>
      </div>
    </div>
  );
}

export function Shell({ user, inboxCount, children }: { user: { name: string; role: string }; inboxCount: number; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, startLogout] = useTransition();
  const [clicked, setClicked] = useState<string | null>(null);
  // close the mobile menu once the new page is shown
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) { setShownPath(pathname); setOpen(false); setClicked(null); }

  const groups: { title?: string; items: NavItem[] }[] = [
    { items: [{ href: "/admin", label: "Tổng quan", icon: "home" }, { href: "/admin/lien-he", label: "Hộp thư liên hệ", icon: "inbox", badge: inboxCount }] },
    { title: "Nội dung hay sửa", items: [
      { href: "/admin/san-pham", label: "Sản phẩm", icon: "box" },
      { href: "/admin/tin-tuc", label: "Tin tức", icon: "news" },
      { href: "/admin/du-an", label: "Dự án", icon: "briefcase" },
      { href: "/admin/nhan-xet", label: "Nhận xét khách hàng", icon: "star" },
    ] },
    { title: "Chữ & ảnh từng trang", items: [
      { href: "/admin/trang/trang-chu", label: "Trang chủ", icon: "globe" },
      { href: "/admin/ve-chung-toi", label: "Trang Về chúng tôi", icon: "globe" },
      { href: "/admin/trang/linh-vuc", label: "Trang Lĩnh vực", icon: "globe" },
      { href: "/admin/trang/san-pham", label: "Trang Sản phẩm", icon: "globe" },
      { href: "/admin/trang/du-an", label: "Trang Dự án", icon: "globe" },
      { href: "/admin/trang/tin-tuc", label: "Trang Tin tức", icon: "globe" },
      { href: "/admin/trang/lien-he", label: "Trang Liên hệ", icon: "globe" },
    ] },
    { title: "Danh sách khác", items: [
      { href: "/admin/linh-vuc", label: "Lĩnh vực kinh doanh", icon: "layers" },
      { href: "/admin/dich-vu", label: "Dịch vụ", icon: "wrench" },
      { href: "/admin/doi-tac", label: "Đối tác", icon: "handshake" },
      { href: "/admin/lanh-dao", label: "Ban lãnh đạo", icon: "users" },
      { href: "/admin/cot-moc", label: "Cột mốc", icon: "flag" },
    ] },
    { title: "Cài đặt", items: [
      { href: "/admin/cai-dat", label: "Cài đặt website", icon: "settings", adminOnly: true },
      { href: "/admin/chinh-sach", label: "Chính sách & điều khoản", icon: "shield", adminOnly: true },
      { href: "/admin/tai-khoan", label: "Tài khoản quản trị", icon: "user", adminOnly: true },
      { href: "/admin/thung-rac", label: "Thùng rác", icon: "trash" },
    ] },
  ];
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Menu quản trị" className="flex h-full flex-col gap-1 overflow-y-auto px-3 pb-4">
      {groups.map((g, gi) => (
        <div key={gi} className="flex flex-col gap-1 pt-3">
          {g.title && <p className="px-3 pb-1 text-[12px] font-semibold tracking-wide text-white/45 uppercase">{g.title}</p>}
          {g.items.filter((i) => !i.adminOnly || user.role === "admin").map((i) => (
            <Link key={i.href} href={i.href} className="admin-nav-link" aria-current={active(i.href) ? "page" : undefined} onClick={() => setClicked(i.href)}>
              <AdminIcon name={i.icon} />
              <span className="flex-1">{i.label}</span>
              {clicked === i.href && !active(i.href) && <Spinner />}
              {!!i.badge && <span className="rounded-full bg-admin-danger px-2 py-0.5 text-[12px] font-bold text-white" aria-label={`${i.badge} liên hệ mới`}>{i.badge}</span>}
            </Link>
          ))}
        </div>
      ))}
      <div className="mt-auto flex flex-col gap-1 border-t border-white/10 pt-3">
        <a href="/vi" target="_blank" rel="noreferrer" className="admin-nav-link"><AdminIcon name="external" /> Xem website</a>
        <Link href="/admin/doi-mat-khau" className="admin-nav-link" aria-current={active("/admin/doi-mat-khau") ? "page" : undefined}><AdminIcon name="key" /> Đổi mật khẩu</Link>
        <button type="button" className="admin-nav-link w-full text-left" onClick={() => startLogout(() => logoutAction())} disabled={loggingOut}>
          {loggingOut ? <Spinner /> : <AdminIcon name="logout" />} {loggingOut ? "Đang đăng xuất…" : "Đăng xuất"}
        </button>
        <p className="px-3 pt-2 text-[13px] text-white/50">{user.name} · {user.role === "admin" ? "Quản trị" : "Biên tập"}</p>
      </div>
    </nav>
  );

  const logo = (
    <Link href="/admin" className="flex items-center gap-3 px-6 py-5" aria-label="NOSCOVA — Tổng quan">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo.png" alt="NOSCOVA" className="h-8 w-auto" />
    </Link>
  );

  return (
    <ConfirmProvider>
      <div className="min-h-screen lg:pl-64">
        {/* desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-admin-sidebar lg:flex">
          {logo}
          {nav}
        </aside>

        {/* mobile top bar */}
        <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-admin-sidebar px-3 lg:hidden">
          <Link href="/admin" aria-label="Tổng quan">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.png" alt="NOSCOVA" className="h-7 w-auto" />
          </Link>
          <button type="button" className="admin-btn !min-h-11 !px-3 text-white" aria-label={open ? "Đóng menu" : "Mở menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <AdminIcon name={open ? "close" : "menu"} className="size-6" /> <span className="text-[15px]">Menu</span>
          </button>
        </div>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-admin-sidebar">
              <div className="flex items-center justify-between pr-2">{logo}
                <button type="button" className="admin-btn !px-3 text-white" aria-label="Đóng menu" onClick={() => setOpen(false)}><AdminIcon name="close" className="size-6" /></button>
              </div>
              {nav}
            </aside>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1040px] px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
      <IdleGuard />
    </ConfirmProvider>
  );
}
