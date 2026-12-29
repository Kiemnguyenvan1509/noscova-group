import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { docToForm, getDoc, listDocs, relationOptions } from "@/lib/admin/data";
import { findCollection } from "@/lib/admin/schema";
import { DocForm } from "@/components/admin/DocForm";
import { PageHeader } from "@/components/admin/ui";
import { Notice } from "@/components/admin/Notice";
import { AdminIcon } from "@/components/admin/icons";

export async function generateMetadata({ params }: { params: Promise<{ collection: string; id: string }> }) {
  const p = await params;
  const def = findCollection(p.collection);
  return { title: def ? (p.id === "moi" ? `Thêm ${def.noun}` : `Sửa ${def.noun}`) : "Quản trị" };
}

export default async function EditPage({ params, searchParams }: { params: Promise<{ collection: string; id: string }>; searchParams: Promise<{ moi?: string; "linh-vuc"?: string }> }) {
  await requireAdmin();
  const { collection, id } = await params;
  const def = findCollection(collection);
  if (!def) notFound();
  const isNew = id === "moi";
  const query = await searchParams;

  // a new product starts with its business: the form that follows depends on it
  const businesses = isNew && def.slug === "products" ? await listDocs(findCollection("linh-vuc")!) : [];
  const business = businesses.find((b) => String(b.id) === query["linh-vuc"]);
  if (businesses.length && !business) return <BusinessPicker items={businesses} />;

  const doc = isNew ? null : await getDoc(def, id);
  if (!isNew && !doc) notFound();

  const relations = [...new Set(def.sections.flatMap((s) => s.fields).filter((f) => f.type === "relation" && f.relationTo).map((f) => f.relationTo!))];
  const options = Object.fromEntries(await Promise.all(relations.map(async (r) => [r, await relationOptions(r)] as const)));
  const initial = docToForm(def.sections, doc);
  if (isNew && "publishedAt" in initial) initial.publishedAt = new Date().toISOString().slice(0, 10);
  if (isNew && "order" in initial) initial.order = "0";
  if (business) initial.business = business.id;
  const titleRaw = doc?.[def.titleField];
  const title = typeof titleRaw === "object" && titleRaw ? titleRaw.vi || titleRaw.en : titleRaw;
  const status = def.drafts ? (doc?._status === "published" ? "published" : "draft") : undefined;

  return (
    <>
      {query.moi && <Notice>Đã tạo {def.noun}. Bạn có thể tiếp tục chỉnh sửa bên dưới.</Notice>}
      <PageHeader
        back={business ? { href: "/admin/san-pham/moi", label: "Chọn lĩnh vực khác" } : { href: `/admin/${def.key}`, label: `Quay lại ${def.title.toLowerCase()}` }}
        title={isNew ? (def.key === "tin-tuc" ? "Viết bài mới" : `Thêm ${def.noun}${business ? `: ${business.title}` : ""}`) : String(title || `Sửa ${def.noun}`)}
        description={isNew ? "Điền các ô có dấu * rồi bấm nút lưu ở cuối trang." : def.drafts ? (status === "published" ? "Đang hiện trên website. Sửa xong bấm “Cập nhật website”." : "Đang là nháp — khách chưa thấy. Bấm “Đăng lên website” khi sẵn sàng.") : "Sửa xong bấm “Lưu thay đổi”, website cập nhật ngay."}
        actions={status ? <span className={`admin-chip !px-3 !py-1 !text-[13px] ${status === "published" ? "admin-chip-success" : "admin-chip-warning"}`}>{status === "published" ? "● Đã đăng" : "● Nháp"}</span> : undefined}
      />
      <DocForm collectionKey={def.key} id={isNew ? null : id} initial={initial} initialStatus={status} slug={doc?.slug} options={options} />
    </>
  );
}

function BusinessPicker({ items }: { items: Awaited<ReturnType<typeof listDocs>> }) {
  return (
    <>
      <PageHeader back={{ href: "/admin/san-pham", label: "Quay lại sản phẩm" }} title="Thêm sản phẩm" description="Sản phẩm mới thuộc lĩnh vực nào? Bấm một ô để mở form nhập." />
      <ul className="grid gap-4 md:grid-cols-3">
        {items.map((b) => (
          <li key={b.id} className="flex">
            <Link
              href={`/admin/san-pham/moi?linh-vuc=${b.id}`}
              className="group flex w-full flex-col overflow-hidden rounded-admin-card border border-admin-border bg-admin-surface transition-colors hover:border-admin-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-primary"
            >
              <span className="relative block aspect-[5/2] bg-admin-bg md:aspect-[5/3]">
                {b.image && <Image src={b.image} alt="" fill sizes="(min-width:768px) 320px, 100vw" className="object-cover" />}
              </span>
              <span className="flex flex-1 flex-col gap-1.5 p-4">
                <span className="text-[17px] font-semibold">{b.title}</span>
                <span className="admin-hint line-clamp-2">{b.sub}</span>
                <span className="mt-auto flex min-h-11 items-center gap-2 pt-2 text-[15px] font-semibold text-admin-primary"><AdminIcon name="plus" className="size-4" /> Thêm sản phẩm</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
