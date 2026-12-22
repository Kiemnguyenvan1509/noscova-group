import { requireRole } from "@/lib/admin/auth";
import { docToForm, getSettingsDoc } from "@/lib/admin/data";
import { LEGAL } from "@/lib/admin/schema";
import { DocForm } from "@/components/admin/DocForm";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Chính sách & điều khoản" };

export default async function LegalPage() {
  await requireRole("admin");
  const initial = docToForm(LEGAL.sections, await getSettingsDoc(LEGAL.slug));
  return (
    <>
      <PageHeader title={LEGAL.title} description={LEGAL.description} />
      <DocForm mode="settings" globalSlug={LEGAL.slug} initial={initial} />
    </>
  );
}
