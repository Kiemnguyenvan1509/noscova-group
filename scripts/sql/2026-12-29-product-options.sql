-- Products: versions and colours the visitor can choose on the product page.
-- Only creates new tables in the schema "noscova"; nothing existing is changed.
BEGIN;
CREATE TABLE "noscova"."products_variants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
CREATE TABLE "noscova"."products_variants_locales" (
  	"name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "noscova"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
CREATE TABLE "noscova"."products_colors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hex" varchar,
  	"image_id" integer
  );
CREATE TABLE "noscova"."products_colors_locales" (
  	"name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "noscova"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
CREATE TABLE "noscova"."_products_v_version_variants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
CREATE TABLE "noscova"."_products_v_version_variants_locales" (
  	"name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "noscova"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
CREATE TABLE "noscova"."_products_v_version_colors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"hex" varchar,
  	"image_id" integer,
  	"_uuid" varchar
  );
CREATE TABLE "noscova"."_products_v_version_colors_locales" (
  	"name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "noscova"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
ALTER TABLE "noscova"."products_variants" ADD CONSTRAINT "products_variants_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."products_variants" ADD CONSTRAINT "products_variants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."products"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."products_variants_locales" ADD CONSTRAINT "products_variants_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."products_variants"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."products_colors" ADD CONSTRAINT "products_colors_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."products_colors" ADD CONSTRAINT "products_colors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."products"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."products_colors_locales" ADD CONSTRAINT "products_colors_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."products_colors"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."_products_v_version_variants" ADD CONSTRAINT "_products_v_version_variants_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."_products_v_version_variants" ADD CONSTRAINT "_products_v_version_variants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."_products_v_version_variants_locales" ADD CONSTRAINT "_products_v_version_variants_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."_products_v_version_variants"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."_products_v_version_colors" ADD CONSTRAINT "_products_v_version_colors_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."_products_v_version_colors" ADD CONSTRAINT "_products_v_version_colors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."_products_v_version_colors_locales" ADD CONSTRAINT "_products_v_version_colors_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."_products_v_version_colors"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "products_variants_image_idx" ON "noscova"."products_variants" USING btree ("image_id");
CREATE INDEX "products_variants_order_idx" ON "noscova"."products_variants" USING btree ("_order");
CREATE INDEX "products_variants_parent_id_idx" ON "noscova"."products_variants" USING btree ("_parent_id");
CREATE UNIQUE INDEX "products_variants_locales_locale_parent_id_unique" ON "noscova"."products_variants_locales" USING btree ("_locale","_parent_id");
CREATE INDEX "products_variants_locales_parent_id_idx" ON "noscova"."products_variants_locales" USING btree ("_parent_id");
CREATE INDEX "products_colors_order_idx" ON "noscova"."products_colors" USING btree ("_order");
CREATE INDEX "products_colors_parent_id_idx" ON "noscova"."products_colors" USING btree ("_parent_id");
CREATE INDEX "products_colors_image_idx" ON "noscova"."products_colors" USING btree ("image_id");
CREATE UNIQUE INDEX "products_colors_locales_locale_parent_id_unique" ON "noscova"."products_colors_locales" USING btree ("_locale","_parent_id");
CREATE INDEX "products_colors_locales_parent_id_idx" ON "noscova"."products_colors_locales" USING btree ("_parent_id");
CREATE INDEX "_products_v_version_variants_image_idx" ON "noscova"."_products_v_version_variants" USING btree ("image_id");
CREATE INDEX "_products_v_version_variants_order_idx" ON "noscova"."_products_v_version_variants" USING btree ("_order");
CREATE INDEX "_products_v_version_variants_parent_id_idx" ON "noscova"."_products_v_version_variants" USING btree ("_parent_id");
CREATE UNIQUE INDEX "_products_v_version_variants_locales_locale_parent_id_unique" ON "noscova"."_products_v_version_variants_locales" USING btree ("_locale","_parent_id");
CREATE INDEX "_products_v_version_variants_locales_parent_id_idx" ON "noscova"."_products_v_version_variants_locales" USING btree ("_parent_id");
CREATE INDEX "_products_v_version_colors_order_idx" ON "noscova"."_products_v_version_colors" USING btree ("_order");
CREATE INDEX "_products_v_version_colors_parent_id_idx" ON "noscova"."_products_v_version_colors" USING btree ("_parent_id");
CREATE INDEX "_products_v_version_colors_image_idx" ON "noscova"."_products_v_version_colors" USING btree ("image_id");
CREATE UNIQUE INDEX "_products_v_version_colors_locales_locale_parent_id_unique" ON "noscova"."_products_v_version_colors_locales" USING btree ("_locale","_parent_id");
CREATE INDEX "_products_v_version_colors_locales_parent_id_idx" ON "noscova"."_products_v_version_colors_locales" USING btree ("_parent_id");
COMMIT;
