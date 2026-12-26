import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { docToForm, getSettingsDoc } from "@/lib/admin/data";
import { PAGE_FORMS } from "@/lib/admin/pages";
import { DocForm } from "@/components/admin/DocForm";
import { PageHeader } from "@/components/admin/ui";

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: PAGE_FORMS[(await params).page]?.title };
}

/** Text and photos of one website page (home, businesses, products…). */
export default async function PageContentAdmin({ params }: Props) {
  await requireAdmin();
  const { page } = await params;
  const def = PAGE_FORMS[page];
  if (!def) notFound();
  const key = `trang/${page}`;
  return (
    <>
      <PageHeader title={def.title} description={def.description} />
      <DocForm key={key} mode="settings" globalSlug={key} initial={docToForm(def.sections, await getSettingsDoc(key))} />
    </>
  );
}
