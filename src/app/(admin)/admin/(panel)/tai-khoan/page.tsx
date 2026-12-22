import { requireRole } from "@/lib/admin/auth";
import { getPayloadClient } from "@/lib/cms";
import { Accounts } from "@/components/admin/Accounts";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Tài khoản quản trị" };

export default async function AccountsPage() {
  const me = await requireRole("admin");
  const payload = await getPayloadClient();
  const res = await payload.find({ collection: "users", limit: 100, depth: 0, overrideAccess: true });
  const users = res.docs.map((u) => ({ id: String(u.id), name: String(u.name ?? u.email), email: String(u.email), role: String(u.role ?? "editor"), me: String(u.id) === String(me.id) }));
  return (
    <>
      <PageHeader title="Tài khoản quản trị" description="Ai được đăng nhập vào trang quản trị và được làm gì." />
      <Accounts users={users} />
    </>
  );
}
