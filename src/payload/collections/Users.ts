import type { Access, CollectionConfig } from "payload";
import { G, isAdmin } from "../shared";

/** Admins reach every account, editors only their own, visitors none. */
const adminOrSelf: Access = ({ req: { user } }) => (!user ? false : user.role === "admin" ? true : { id: { equals: user.id } });

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: { en: "User", vi: "Người dùng" }, plural: { en: "Users", vi: "Người dùng" } },
  auth: { maxLoginAttempts: 5, lockTime: 10 * 60 * 1000, tokenExpiration: 60 * 60 * 8 },
  admin: { useAsTitle: "name", defaultColumns: ["name", "email", "role", "updatedAt"], group: G.settings, hidden: ({ user }) => (user as { role?: string } | null)?.role !== "admin",
    description: { en: "Admins manage everything. Editors can edit website content only.", vi: "Quản trị: toàn quyền. Biên tập: chỉ sửa nội dung website." } },
  access: {
    read: adminOrSelf,
    create: isAdmin,
    delete: isAdmin,
    update: adminOrSelf,
  },
  fields: [
    { name: "name", type: "text", required: true, label: { en: "Full name", vi: "Họ tên" } },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      saveToJWT: true,
      label: { en: "Role", vi: "Vai trò" },
      options: [
        { label: { en: "Admin", vi: "Quản trị" }, value: "admin" },
        { label: { en: "Editor", vi: "Biên tập" }, value: "editor" },
      ],
      access: { update: ({ req: { user } }) => user?.role === "admin" },
    },
  ],
};
