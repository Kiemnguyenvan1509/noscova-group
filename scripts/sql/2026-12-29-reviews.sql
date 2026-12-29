-- Customer reviews: the "reviews" collection, its two titles in the "pages" global, and the lock column Payload keeps per collection.
-- Only adds types, tables and empty columns in the schema "noscova"; nothing existing is changed.
BEGIN;
CREATE TYPE "noscova"."enum_reviews_status" AS ENUM('draft', 'published');
CREATE TYPE "noscova"."enum__reviews_v_version_status" AS ENUM('draft', 'published');
CREATE TYPE "noscova"."enum__reviews_v_published_locale" AS ENUM('en', 'vi');
CREATE TABLE "noscova"."reviews" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"rating" varchar,
  	"product_id" integer,
  	"photo_id" integer,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"_status" "noscova"."enum_reviews_status" DEFAULT 'draft'
  );
CREATE TABLE "noscova"."reviews_locales" (
  	"role" varchar,
  	"quote" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "noscova"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
CREATE TABLE "noscova"."_reviews_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_rating" varchar,
  	"version_product_id" integer,
  	"version_photo_id" integer,
  	"version_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "noscova"."enum__reviews_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "noscova"."enum__reviews_v_published_locale",
  	"latest" boolean
  );
CREATE TABLE "noscova"."_reviews_v_locales" (
  	"version_role" varchar,
  	"version_quote" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "noscova"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
ALTER TABLE "noscova"."payload_locked_documents_rels" ADD COLUMN "reviews_id" integer;
ALTER TABLE "noscova"."pages_locales" ADD COLUMN "home_reviews_eyebrow" varchar;
ALTER TABLE "noscova"."pages_locales" ADD COLUMN "home_reviews_title" varchar;
ALTER TABLE "noscova"."reviews" ADD CONSTRAINT "reviews_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "noscova"."products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."reviews" ADD CONSTRAINT "reviews_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."reviews_locales" ADD CONSTRAINT "reviews_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."reviews"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."_reviews_v" ADD CONSTRAINT "_reviews_v_parent_id_reviews_id_fk" FOREIGN KEY ("parent_id") REFERENCES "noscova"."reviews"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."_reviews_v" ADD CONSTRAINT "_reviews_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "noscova"."products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."_reviews_v" ADD CONSTRAINT "_reviews_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."_reviews_v_locales" ADD CONSTRAINT "_reviews_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."_reviews_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reviews_fk" FOREIGN KEY ("reviews_id") REFERENCES "noscova"."reviews"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "reviews_product_idx" ON "noscova"."reviews" USING btree ("product_id");
CREATE INDEX "reviews_photo_idx" ON "noscova"."reviews" USING btree ("photo_id");
CREATE INDEX "reviews_updated_at_idx" ON "noscova"."reviews" USING btree ("updated_at");
CREATE INDEX "reviews_created_at_idx" ON "noscova"."reviews" USING btree ("created_at");
CREATE INDEX "reviews_deleted_at_idx" ON "noscova"."reviews" USING btree ("deleted_at");
CREATE INDEX "reviews__status_idx" ON "noscova"."reviews" USING btree ("_status");
CREATE UNIQUE INDEX "reviews_locales_locale_parent_id_unique" ON "noscova"."reviews_locales" USING btree ("_locale","_parent_id");
CREATE INDEX "reviews_locales_parent_id_idx" ON "noscova"."reviews_locales" USING btree ("_parent_id");
CREATE INDEX "_reviews_v_parent_idx" ON "noscova"."_reviews_v" USING btree ("parent_id");
CREATE INDEX "_reviews_v_version_version_product_idx" ON "noscova"."_reviews_v" USING btree ("version_product_id");
CREATE INDEX "_reviews_v_version_version_photo_idx" ON "noscova"."_reviews_v" USING btree ("version_photo_id");
CREATE INDEX "_reviews_v_version_version_updated_at_idx" ON "noscova"."_reviews_v" USING btree ("version_updated_at");
CREATE INDEX "_reviews_v_version_version_created_at_idx" ON "noscova"."_reviews_v" USING btree ("version_created_at");
CREATE INDEX "_reviews_v_version_version_deleted_at_idx" ON "noscova"."_reviews_v" USING btree ("version_deleted_at");
CREATE INDEX "_reviews_v_version_version__status_idx" ON "noscova"."_reviews_v" USING btree ("version__status");
CREATE INDEX "_reviews_v_created_at_idx" ON "noscova"."_reviews_v" USING btree ("created_at");
CREATE INDEX "_reviews_v_updated_at_idx" ON "noscova"."_reviews_v" USING btree ("updated_at");
CREATE INDEX "_reviews_v_snapshot_idx" ON "noscova"."_reviews_v" USING btree ("snapshot");
CREATE INDEX "_reviews_v_published_locale_idx" ON "noscova"."_reviews_v" USING btree ("published_locale");
CREATE INDEX "_reviews_v_latest_idx" ON "noscova"."_reviews_v" USING btree ("latest");
CREATE UNIQUE INDEX "_reviews_v_locales_locale_parent_id_unique" ON "noscova"."_reviews_v_locales" USING btree ("_locale","_parent_id");
CREATE INDEX "_reviews_v_locales_parent_id_idx" ON "noscova"."_reviews_v_locales" USING btree ("_parent_id");
CREATE INDEX "payload_locked_documents_rels_reviews_id_idx" ON "noscova"."payload_locked_documents_rels" USING btree ("reviews_id");
COMMIT;
