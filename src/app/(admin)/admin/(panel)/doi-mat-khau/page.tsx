import { requireAdmin } from "@/lib/admin/auth";
import { ChangePassword } from "@/components/admin/Accounts";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Đổi mật khẩu" };

export default async function PasswordPage() {
  const me = await requireAdmin();
  return (
    <>
      <PageHeader title="Đổi mật khẩu" description={`Tài khoản: ${me.email}`} />
      <ChangePassword />
    </>
  );
}
