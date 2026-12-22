import Link from "next/link";
import type { Where } from "payload";
import { getPayloadClient } from "@/lib/cms";
import { requireAdmin } from "@/lib/admin/auth";
import { INQUIRY_STATUS } from "@/lib/admin/schema";
import { PageHeader } from "@/components/admin/ui";
import { Notice } from "@/components/admin/Notice";
import { interestLabels } from "@/lib/admin/data";

export const metadata = { title: "Hộp thư liên hệ" };

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ "trang-thai"?: string; "linh-vuc"?: string; "da-xoa"?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const filter = sp["trang-thai"] && INQUIRY_STATUS[sp["trang-thai"]] ? sp["trang-thai"] : "";
  const labels = await interestLabels();
  const area = sp["linh-vuc"] && labels[sp["linh-vuc"]] ? sp["linh-vuc"] : "";
  const payload = await getPayloadClient();
  const where: Where = { and: [...(filter ? [{ status: { equals: filter } } as Where] : []), ...(area ? [{ interest: { equals: area } } as Where] : [])] };
  const res = await payload.find({ collection: "contact-submissions", limit: 200, sort: "-createdAt", depth: 0, where, overrideAccess: true });
  const tabs = [{ value: "", label: "Tất cả" }, ...Object.entries(INQUIRY_STATUS).map(([value, v]) => ({ value, label: v.label }))];
  const areas = [{ value: "", label: "Mọi lĩnh vực" }, ...Object.entries(labels).map(([value, label]) => ({ value, label }))];
  const url = (st: string, ar: string) => {
    const q = new URLSearchParams({ ...(st ? { "trang-thai": st } : {}), ...(ar ? { "linh-vuc": ar } : {}) }).toString();
    return q ? `/admin/lien-he?${q}` : "/admin/lien-he";
  };
  return (
    <>
      {sp["da-xoa"] && <Notice>Đã chuyển liên hệ vào thùng rác — có thể khôi phục trong 30 ngày.</Notice>}
      <PageHeader title="Hộp thư liên hệ" description="Tin nhắn khách gửi từ form Liên hệ trên website. Bấm vào một tin để đọc và cập nhật trạng thái." />
      <nav className="mb-4 flex flex-wrap gap-2" aria-label="Lọc theo trạng thái">
        {tabs.map((t) => (
          <Link key={t.value} href={url(t.value, area)} className={`admin-btn ${filter === t.value ? "admin-btn-primary" : "admin-btn-ghost"}`} aria-current={filter === t.value ? "page" : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>
      <nav className="mb-4 flex flex-wrap gap-2" aria-label="Lọc theo lĩnh vực quan tâm">
        {areas.map((a) => (
          <Link key={a.value} href={url(filter, a.value)} className={`admin-btn ${area === a.value ? "admin-btn-primary" : "admin-btn-ghost"}`} aria-current={area === a.value ? "page" : undefined}>
            {a.label}
          </Link>
        ))}
      </nav>
      {res.docs.length === 0 ? (
        <p className="admin-card text-center text-admin-muted">{filter || area ? "Không có liên hệ nào phù hợp bộ lọc." : "Chưa có liên hệ nào. Khi khách gửi form trên website, tin nhắn sẽ hiện ở đây."}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {res.docs.map((d) => {
            const st = INQUIRY_STATUS[String(d.status)] ?? INQUIRY_STATUS.new;
            return (
              <li key={d.id}>
                <Link href={`/admin/lien-he/${d.id}`} className="admin-card flex flex-col gap-1 !p-4 transition-shadow hover:shadow-lg">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={`text-[16px] ${d.status === "new" ? "font-bold" : "font-semibold"}`}>{String(d.name)}</span>
                    <span className={`admin-chip ${st.chip}`}>{st.label}</span>
                    {d.interest && labels[String(d.interest)] && <span className="admin-chip admin-chip-neutral">{labels[String(d.interest)]}</span>}
                    <span className="ml-auto text-[13px] text-admin-muted">{new Date(String(d.createdAt)).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}</span>
                  </span>
                  <span className="text-[13px] text-admin-muted">{[d.company, d.email, d.phone].filter(Boolean).join(" · ")}</span>
                  <span className="line-clamp-2 text-[15px]">{String(d.message ?? "")}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
