import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { docToForm, getDoc, relationOptions } from "@/lib/admin/data";
import { findCollection } from "@/lib/admin/schema";
import { DocForm } from "@/components/admin/DocForm";
import { PageHeader } from "@/components/admin/ui";
import { Notice } from "@/components/admin/Notice";

export async function generateMetadata({ params }: { params: Promise<{ collection: string; id: string }> }) {
  const p = await params;
  const def = findCollection(p.collection);
  return { title: def ? (p.id === "moi" ? `Thêm ${def.noun}` : `Sửa ${def.noun}`) : "Quản trị" };
}

export default async function EditPage({ params, searchParams }: { params: Promise<{ collection: string; id: string }>; searchParams: Promise<{ moi?: string }> }) {
  await requireAdmin();
  const { collection, id } = await params;
  const def = findCollection(collection);
  if (!def) notFound();
  const isNew = id === "moi";
  const doc = isNew ? null : await getDoc(def, id);
  if (!isNew && !doc) notFound();

  const relations = [...new Set(def.sections.flatMap((s) => s.fields).filter((f) => f.type === "relation" && f.relationTo).map((f) => f.relationTo!))];
  const options = Object.fromEntries(await Promise.all(relations.map(async (r) => [r, await relationOptions(r)] as const)));
  const initial = docToForm(def.sections, doc);
  if (isNew && "publishedAt" in initial) initial.publishedAt = new Date().toISOString().slice(0, 10);
  if (isNew && "order" in initial) initial.order = "0";
  const titleRaw = doc?.[def.titleField];
  const title = typeof titleRaw === "object" && titleRaw ? titleRaw.vi || titleRaw.en : titleRaw;
  const status = def.drafts ? (doc?._status === "published" ? "published" : "draft") : undefined;

  return (
    <>
      {(await searchParams).moi && <Notice>Đã tạo {def.noun}. Bạn có thể tiếp tục chỉnh sửa bên dưới.</Notice>}
      <PageHeader
        back={{ href: `/admin/${def.key}`, label: `Quay lại ${def.title.toLowerCase()}` }}
        title={isNew ? (def.key === "tin-tuc" ? "Viết bài mới" : `Thêm ${def.noun}`) : String(title || `Sửa ${def.noun}`)}
        description={isNew ? "Điền các ô có dấu * rồi bấm nút lưu ở cuối trang." : def.drafts ? (status === "published" ? "Đang hiện trên website. Sửa xong bấm “Cập nhật website”." : "Đang là nháp — khách chưa thấy. Bấm “Đăng lên website” khi sẵn sàng.") : "Sửa xong bấm “Lưu thay đổi”, website cập nhật ngay."}
        actions={status ? <span className={`admin-chip !px-3 !py-1 !text-[13px] ${status === "published" ? "admin-chip-success" : "admin-chip-warning"}`}>{status === "published" ? "● Đã đăng" : "● Nháp"}</span> : undefined}
      />
      <DocForm collectionKey={def.key} id={isNew ? null : id} initial={initial} initialStatus={status} slug={doc?.slug} options={options} />
    </>
  );
}
