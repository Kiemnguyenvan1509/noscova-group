import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getPayloadClient } from "@/lib/cms";

export type AdminUser = { id: number | string; name: string; email: string; role: "admin" | "editor" };

export const TOKEN_COOKIE = "payload-token";
export const LOGIN_PATH = "/admin/dang-nhap";

/** Current signed-in CMS user, or null. Reads the Payload token cookie. */
export async function getAdminUser(): Promise<AdminUser | null> {
  try {
    const payload = await getPayloadClient();
    const { user } = await payload.auth({ headers: await headers() });
    if (!user || (user as { collection?: string }).collection !== "users") return null;
    const u = user as unknown as AdminUser;
    return { id: u.id, name: u.name || u.email, email: u.email, role: u.role === "admin" ? "admin" : "editor" };
  } catch {
    return null;
  }
}

/** First line of every admin page / Server Action. Redirects to login when the session is gone. */
export async function requireAdmin(): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) {
    // a stale cookie means the session expired; no cookie means a normal first visit
    const hadSession = (await cookies()).has(TOKEN_COOKIE);
    redirect(hadSession ? `${LOGIN_PATH}?ly-do=het-phien` : LOGIN_PATH);
  }
  return user;
}

/** Only for "Admin" role (users, site settings). */
export async function requireRole(role: "admin"): Promise<AdminUser> {
  const user = await requireAdmin();
  if (user.role !== role) redirect("/admin?loi=khong-du-quyen");
  return user;
}

export async function setTokenCookie(token: string, exp?: number) {
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(exp ? { expires: new Date(exp * 1000) } : {}),
  });
}

export async function clearTokenCookie() {
  (await cookies()).delete(TOKEN_COOKIE);
}
