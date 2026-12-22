import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { counts } from "@/lib/admin/data";
import { getPayloadClient } from "@/lib/cms";
import { COLLECTIONS, INQUIRY_STATUS } from "@/lib/admin/schema";
import { AdminIcon } from "@/components/admin/icons";
import { PageHeader } from "@/components/admin/ui";
import { Notice } from "@/components/admin/Notice";

export const metadata = { title: "Tổng quan" };

/** Permanently remove items that have been in the trash for more than 30 days. */
async function purgeTrash() {
  const payload = await getPayloadClient();
  const limit = new Date(Date.now() - 30 * 86_400_000).toISOString();
  for (const slug of [...COLLECTIONS.map((c) => c.slug), "contact-submissions"]) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await payload.delete({ collection: slug as any, trash: true, where: { deletedAt: { less_than: limit } }, overrideAccess: true }).catch(() => {});
  }
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ loi?: string }> }) {
  const user = await requireAdmin();
  const { loi } = await searchParams;
  purgeTrash().catch(() => {});
  const c = await counts();
  const payload = await getPayloadClient();
  const latest = await payload.find({ collection: "contact-submissions", limit: 5, sort: "-createdAt", depth: 0, overrideAccess: true });
  const hour = new Date().getHours();
  const greet = hour < 11 ? "Chào buổi sáng" : hour < 18 ? "Chào buổi chiều" : "Chào buổi tối";

  const stats = [
    { label: "Liên hệ chưa xử lý", value: c.newInquiries, href: "/admin/lien-he?trang-thai=new", alert: c.newInquiries > 0 },
    { label: "Sản phẩm", value: c.products, href: "/admin/san-pham" },
    { label: "Bài viết", value: c.posts, href: "/admin/tin-tuc" },
    { label: "Bài nháp chưa đăng", value: c.drafts, href: "/admin/tin-tuc" },
  ];
  const actions = [
    { label: "Thêm sản phẩm", href: "/admin/san-pham/moi", icon: "box" as const },
    { label: "Viết bài mới", href: "/admin/tin-tuc/moi", icon: "news" as const },
    { label: "Thêm dự án", href: "/admin/du-an/moi", icon: "briefcase" as const },
    ...(user.role === "admin" ? [{ label: "Sửa banner & thông tin", href: "/admin/cai-dat", icon: "settings" as const }] : []),
  ];

  return (
    <>
      {loi === "khong-du-quyen" && <Notice type="warn">Tài khoản của bạn không có quyền vào mục đó. Liên hệ người quản trị nếu cần.</Notice>}
      <PageHeader title={`${greet}, ${user.name}`} description="Quản lý nội dung website NOSCOVA GROUP. Mọi thay đổi được cập nhật lên website ngay sau khi lưu." actions={<a href="/vi" target="_blank" rel="noreferrer" className="admin-btn admin-btn-ghost"><AdminIcon name="external" className="size-4" /> Xem website</a>} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`admin-card flex flex-col gap-1 !p-4 transition-shadow hover:shadow-lg ${s.alert ? "ring-2 ring-admin-warning/40" : ""}`}>
            <span className={`text-[32px] leading-none font-bold ${s.alert ? "text-admin-warning" : ""}`}>{s.value}</span>
            <span className="text-[14px] text-admin-muted">{s.label}</span>
          </Link>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-[18px] font-semibold">Thao tác nhanh</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {actions.map((a) => (
            <Link key={a.href} href={a.href} className="admin-btn admin-btn-primary !min-h-14 !justify-start !px-4 !text-left text-[16px] !whitespace-normal">
              <AdminIcon name={a.icon} className="size-5" /> {a.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="admin-card mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[18px] font-semibold">Liên hệ mới nhất</h2>
          <Link href="/admin/lien-he" className="admin-btn admin-btn-ghost">Xem hộp thư</Link>
        </div>
        {latest.docs.length === 0 ? (
          <p className="text-admin-muted">Chưa có liên hệ nào. Khi khách gửi form trên website, tin nhắn sẽ hiện ở đây.</p>
        ) : (
          <ul className="divide-y divide-admin-border">
            {latest.docs.map((d) => {
              const st = INQUIRY_STATUS[String(d.status)] ?? INQUIRY_STATUS.new;
              return (
                <li key={d.id}>
                  <Link href={`/admin/lien-he/${d.id}`} className="flex min-h-14 flex-wrap items-center gap-3 py-2 hover:text-admin-primary">
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold">{String(d.name)}</span>
                      <span className="line-clamp-1 text-[13px] text-admin-muted">{[d.company, d.email].filter(Boolean).join(" · ")}</span>
                    </span>
                    <span className={`admin-chip ${st.chip}`}>{st.label}</span>
                    <span className="text-[13px] text-admin-muted">{new Date(String(d.createdAt)).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
