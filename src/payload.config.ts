import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { seoPlugin } from "@payloadcms/plugin-seo";
import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { en } from "@payloadcms/translations/languages/en";
import { vi } from "@payloadcms/translations/languages/vi";
import sharp from "sharp";

import { Users } from "./payload/collections/Users";
import { Media } from "./payload/collections/Media";
import { Businesses, Leadership, Milestones, Partners, Posts, Products, Projects, Services } from "./payload/collections/content";
import { ContactSubmissions } from "./payload/collections/ContactSubmissions";
import { SiteSettings } from "./payload/globals/SiteSettings";
import { Legal } from "./payload/globals/Legal";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const DATABASE_URI = process.env.DATABASE_URI ?? "";
const usePostgres = DATABASE_URI.startsWith("postgres");

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  secret: process.env.PAYLOAD_SECRET || "",
  // The admin UI (/admin) was removed; Payload runs headless (Local API + REST for the website).
  admin: { user: Users.slug, importMap: { baseDir: dirname } },
  i18n: { supportedLanguages: { vi, en }, fallbackLanguage: "vi" },
  localization: {
    locales: [
      { label: "English", code: "en" },
      { label: "Tiếng Việt", code: "vi" },
    ],
    defaultLocale: "en",
    fallback: true,
  },
  collections: [ContactSubmissions, Products, Businesses, Services, Posts, Projects, Partners, Leadership, Milestones, Media, Users],
  globals: [SiteSettings, Legal],
  editor: lexicalEditor(),
  // Production: shared self-hosted Supabase Postgres, isolated in its own schema.
  // Local fallback without DATABASE_URI: a SQLite file so the CMS can run immediately.
  db: usePostgres
    ? postgresAdapter({
        pool: { connectionString: DATABASE_URI },
        schemaName: process.env.DATABASE_SCHEMA || "noscova",
        migrationDir: path.resolve(dirname, "migrations"),
      })
    : sqliteAdapter({ client: { url: DATABASE_URI || "file:./noscova.db" } }),
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || "no-reply@noscova.com",
        defaultFromName: "NOSCOVA GROUP",
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  sharp,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  plugins: [
    // On Vercel the filesystem is read-only: store uploads in Vercel Blob when its token is set.
    // Without the token (local dev, VPS) files stay in ./media as before.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN || "",
    }),
    seoPlugin({
      collections: ["products", "posts", "businesses", "projects"],
      uploadsCollection: "media",
      tabbedUI: false,
      generateTitle: ({ doc }) => `${(doc as { title?: string; name?: string })?.title ?? (doc as { name?: string })?.name ?? ""} · NOSCOVA GROUP`,
      generateDescription: ({ doc }) => (doc as { short?: string; excerpt?: string })?.short ?? (doc as { excerpt?: string })?.excerpt ?? "",
    }),
  ],
});
