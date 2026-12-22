import { notFound } from "next/navigation";
import { getPayloadClient } from "@/lib/cms";
import { requireAdmin } from "@/lib/admin/auth";
import { InquiryDetail } from "@/components/admin/InquiryDetail";
import { PageHeader } from "@/components/admin/ui";
import { interestLabels } from "@/lib/admin/data";

export const metadata = { title: "Chi tiết liên hệ" };

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const payload = await getPayloadClient();
  const d = await payload.findByID({ collection: "contact-submissions", id, depth: 0, overrideAccess: true }).catch(() => null);
  if (!d) notFound();
  const INTEREST = await interestLabels();
  // opening a new inquiry marks it as being handled
  const rows: [string, string][] = [
    ["Email", String(d.email ?? "")], ["Điện thoại", String(d.phone ?? "")], ["Công ty", String(d.company ?? "")],
    ["Quan tâm", INTEREST[String(d.interest)] ?? String(d.interest ?? "")], ["Ngôn ngữ", d.language === "vi" ? "Tiếng Việt" : "English"],
    ["Gửi lúc", new Date(String(d.createdAt)).toLocaleString("vi-VN")],
  ];
  return (
    <>
      <PageHeader back={{ href: "/admin/lien-he", label: "Quay lại hộp thư" }} title={String(d.name)} description="Thông tin khách gửi từ website." />
      <div className="flex flex-col gap-5">
        <section className="admin-card">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {rows.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex flex-col">
                <dt className="text-[13px] text-admin-muted">{k}</dt>
                <dd className="text-[15px] font-medium break-words">{k === "Email" ? <a className="text-admin-primary underline" href={`mailto:${v}`}>{v}</a> : k === "Điện thoại" ? <a className="text-admin-primary underline" href={`tel:${v}`}>{v}</a> : v}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-5 text-[14px] font-semibold">Nội dung tin nhắn</h2>
          <p className="mt-2 rounded-admin bg-admin-bg p-4 text-[16px] leading-relaxed whitespace-pre-line">{String(d.message ?? "")}</p>
          <a className="admin-btn admin-btn-primary mt-4" href={`mailto:${String(d.email)}?subject=${encodeURIComponent("Re: Liên hệ NOSCOVA GROUP")}`}>Trả lời qua email</a>
        </section>
        <InquiryDetail id={String(d.id)} name={String(d.name)} initial={{ status: String(d.status ?? "new"), notes: String(d.notes ?? "") }} />
      </div>
    </>
  );
}
