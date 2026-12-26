-- Adds the tables of the "about" global (page /about-us, edited in /admin/ve-chung-toi).
-- Only creates new tables in the schema "noscova"; nothing existing is changed.
BEGIN;
CREATE TABLE "noscova"."about_story_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" numeric NOT NULL,
  	"suffix" varchar
  );
CREATE TABLE "noscova"."about_story_stats_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "noscova"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
CREATE TABLE "noscova"."about_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"numeral" varchar NOT NULL
  );
CREATE TABLE "noscova"."about_values_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "noscova"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
CREATE TABLE "noscova"."about" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_image_id" integer,
  	"story_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
CREATE TABLE "noscova"."about_locales" (
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_text" varchar,
  	"story_eyebrow" varchar,
  	"story_title" varchar,
  	"story_text" varchar,
  	"vision_eyebrow" varchar,
  	"vision_title" varchar,
  	"journey_eyebrow" varchar,
  	"journey_title" varchar,
  	"team_eyebrow" varchar,
  	"team_title" varchar,
  	"team_text" varchar,
  	"cta_eyebrow" varchar,
  	"cta_title" varchar,
  	"cta_text" varchar,
  	"cta_button" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "noscova"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
ALTER TABLE "noscova"."about_story_stats" ADD CONSTRAINT "about_story_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."about"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."about_story_stats_locales" ADD CONSTRAINT "about_story_stats_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."about_story_stats"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."about_values" ADD CONSTRAINT "about_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."about"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."about_values_locales" ADD CONSTRAINT "about_values_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."about_values"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "noscova"."about" ADD CONSTRAINT "about_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."about" ADD CONSTRAINT "about_story_image_id_media_id_fk" FOREIGN KEY ("story_image_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."about_locales" ADD CONSTRAINT "about_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."about"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "about_story_stats_order_idx" ON "noscova"."about_story_stats" USING btree ("_order");
CREATE INDEX "about_story_stats_parent_id_idx" ON "noscova"."about_story_stats" USING btree ("_parent_id");
CREATE UNIQUE INDEX "about_story_stats_locales_locale_parent_id_unique" ON "noscova"."about_story_stats_locales" USING btree ("_locale","_parent_id");
CREATE INDEX "about_story_stats_locales_parent_id_idx" ON "noscova"."about_story_stats_locales" USING btree ("_parent_id");
CREATE INDEX "about_values_order_idx" ON "noscova"."about_values" USING btree ("_order");
CREATE INDEX "about_values_parent_id_idx" ON "noscova"."about_values" USING btree ("_parent_id");
CREATE UNIQUE INDEX "about_values_locales_locale_parent_id_unique" ON "noscova"."about_values_locales" USING btree ("_locale","_parent_id");
CREATE INDEX "about_values_locales_parent_id_idx" ON "noscova"."about_values_locales" USING btree ("_parent_id");
CREATE INDEX "about_hero_hero_image_idx" ON "noscova"."about" USING btree ("hero_image_id");
CREATE INDEX "about_story_story_image_idx" ON "noscova"."about" USING btree ("story_image_id");
CREATE UNIQUE INDEX "about_locales_locale_parent_id_unique" ON "noscova"."about_locales" USING btree ("_locale","_parent_id");
CREATE INDEX "about_locales_parent_id_idx" ON "noscova"."about_locales" USING btree ("_parent_id");
COMMIT;
