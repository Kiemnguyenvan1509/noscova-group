import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { seoPlugin } from "@payloadcms/plugin-seo";
import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import { en } from "@payloadcms/translations/languages/en";
import { vi } from "@payloadcms/translations/languages/vi";
import sharp from "sharp";

import { Users } from "./payload/collections/Users";
import { Media } from "./payload/collections/Media";
import { Businesses, Leadership, Milestones, Partners, Posts, Products, Projects, Reviews, Services } from "./payload/collections/content";
import { ContactSubmissions } from "./payload/collections/ContactSubmissions";
import { SiteSettings } from "./payload/globals/SiteSettings";
import { Legal } from "./payload/globals/Legal";
import { About } from "./payload/globals/About";
import { Pages } from "./payload/globals/Pages";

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
  collections: [ContactSubmissions, Products, Businesses, Services, Posts, Projects, Reviews, Partners, Leadership, Milestones, Media, Users],
  globals: [SiteSettings, Pages, About, Legal],
  editor: lexicalEditor(),
  // Production: shared self-hosted Supabase Postgres, isolated in its own schema.
  // Local fallback without DATABASE_URI: a SQLite file so the CMS can run immediately.
  db: usePostgres
    ? postgresAdapter({
        // The Supabase pooler is shared with other projects: keep each process's pool small
        // (the build runs several workers in parallel, each with its own pool).
        pool: { connectionString: DATABASE_URI, max: Number(process.env.DATABASE_POOL_MAX) || 5 },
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
    seoPlugin({
      collections: ["products", "posts", "businesses", "projects"],
      uploadsCollection: "media",
      tabbedUI: false,
      generateTitle: ({ doc }) => `${(doc as { title?: string; name?: string })?.title ?? (doc as { name?: string })?.name ?? ""} · NOSCOVA GROUP`,
      generateDescription: ({ doc }) => (doc as { short?: string; excerpt?: string })?.short ?? (doc as { excerpt?: string })?.excerpt ?? "",
    }),
  ],
});
