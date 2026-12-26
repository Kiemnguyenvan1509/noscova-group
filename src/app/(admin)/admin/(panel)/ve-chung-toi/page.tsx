import { requireAdmin } from "@/lib/admin/auth";
import { docToForm, getSettingsDoc } from "@/lib/admin/data";
import { ABOUT } from "@/lib/admin/schema";
import { DocForm } from "@/components/admin/DocForm";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Trang Về chúng tôi" };

export default async function AboutAdminPage() {
  await requireAdmin();
  const initial = docToForm(ABOUT.sections, await getSettingsDoc(ABOUT.slug));
  return (
    <>
      <PageHeader title={ABOUT.title} description={ABOUT.description} />
      <DocForm mode="settings" globalSlug={ABOUT.slug} initial={initial} />
    </>
  );
}
