import { requireAdmin } from "@/lib/admin/auth";
import { getPayloadClient } from "@/lib/cms";
import { COLLECTIONS } from "@/lib/admin/schema";
import { relUrl, type Doc } from "@/lib/admin/data";
import { TrashList, type TrashItem } from "@/components/admin/TrashList";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Thùng rác" };

export default async function TrashPage() {
  await requireAdmin();
  const payload = await getPayloadClient();
  const sources = [...COLLECTIONS.map((c) => ({ slug: c.slug, noun: c.noun, title: c.titleField, image: c.imageField })), { slug: "contact-submissions", noun: "liên hệ", title: "name", image: undefined }];
  const items: TrashItem[] = [];
  for (const s of sources) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await payload.find({ collection: s.slug as any, trash: true, where: { deletedAt: { exists: true } }, locale: "vi", depth: 1, limit: 200, overrideAccess: true });
    for (const d of res.docs as Doc[]) {
      const img = s.image ? d[s.image] : null;
      items.push({ id: String(d.id), slug: s.slug, noun: s.noun, name: String(d[s.title] ?? "(không tên)"), image: img && typeof img === "object" ? relUrl(img.sizes?.thumbnail?.url || img.url) : "", deletedAt: String(d.deletedAt) });
    }
  }
  items.sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
  return (
    <>
      <PageHeader title="Thùng rác" description="Nội dung đã xoá được giữ 30 ngày rồi tự xoá hẳn. Bấm “Khôi phục” để đưa lại lên website." />
      <TrashList items={items} />
    </>
  );
}
