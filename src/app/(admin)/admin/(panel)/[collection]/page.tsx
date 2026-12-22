import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { listDocs } from "@/lib/admin/data";
import { findCollection } from "@/lib/admin/schema";
import { ListView } from "@/components/admin/ListView";
import { PageHeader } from "@/components/admin/ui";
import { AdminIcon } from "@/components/admin/icons";
import { Notice } from "@/components/admin/Notice";

export async function generateMetadata({ params }: { params: Promise<{ collection: string }> }) {
  return { title: findCollection((await params).collection)?.title ?? "Quản trị" };
}

export default async function CollectionPage({ params, searchParams }: { params: Promise<{ collection: string }>; searchParams: Promise<{ "da-xoa"?: string }> }) {
  await requireAdmin();
  const def = findCollection((await params).collection);
  if (!def) notFound();
  const sp = await searchParams;
  const rows = await listDocs(def);
  return (
    <>
      {sp["da-xoa"] && <Notice>Đã chuyển vào thùng rác — có thể khôi phục trong 30 ngày (mục Thùng rác).</Notice>}
      <PageHeader
        title={def.title}
        description={def.description}
        actions={<Link href={`/admin/${def.key}/moi`} className="admin-btn admin-btn-primary"><AdminIcon name="plus" className="size-5" /> {def.key === "tin-tuc" ? "Viết bài mới" : `Thêm ${def.noun}`}</Link>}
      />
      <ListView collectionKey={def.key} rows={rows} />
    </>
  );
}
