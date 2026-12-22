import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata = { title: "Đăng nhập" };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ "ly-do"?: string }> }) {
  if (await getAdminUser()) redirect("/admin");
  const { "ly-do": reason } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10" style={{ background: "radial-gradient(40% 45% at 20% 0%, rgb(58 61 88 / .55), transparent 70%), radial-gradient(40% 45% at 80% 0%, rgb(58 61 88 / .55), transparent 70%), #0c0e1b" }}>
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="NOSCOVA" className="h-12 w-auto" />
          <p className="text-[13px] font-semibold tracking-[0.2em] text-white/60 uppercase">Trang quản trị website</p>
        </div>
        <div className="admin-card !p-6 sm:!p-8">
          <h1 className="mb-1 text-[24px] font-bold">Đăng nhập</h1>
          <p className="mb-6 text-admin-muted">Dùng email và mật khẩu được cấp để quản lý nội dung website.</p>
          <LoginForm reason={reason} />
        </div>
      </div>
    </main>
  );
}
