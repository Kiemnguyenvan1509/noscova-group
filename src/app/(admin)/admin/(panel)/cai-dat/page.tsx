import { requireRole } from "@/lib/admin/auth";
import { docToForm, getSettingsDoc } from "@/lib/admin/data";
import { SETTINGS } from "@/lib/admin/schema";
import { DocForm } from "@/components/admin/DocForm";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Cài đặt website" };

export default async function SettingsPage() {
  await requireRole("admin");
  const initial = docToForm(SETTINGS.sections, await getSettingsDoc(SETTINGS.slug));
  return (
    <>
      <PageHeader title={SETTINGS.title} description={SETTINGS.description} />
      <DocForm mode="settings" initial={initial} />
    </>
  );
}
