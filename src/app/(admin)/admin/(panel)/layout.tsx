import { requireAdmin } from "@/lib/admin/auth";
import { counts } from "@/lib/admin/data";
import { Shell } from "@/components/admin/Shell";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const c = await counts().catch(() => ({ newInquiries: 0 }));
  return <Shell user={{ name: user.name, role: user.role }} inboxCount={c.newInquiries}>{children}</Shell>;
}
