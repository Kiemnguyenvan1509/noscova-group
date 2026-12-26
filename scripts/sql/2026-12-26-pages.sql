-- Adds the tables of the "pages" global (text and photos edited in /admin/trang/*).
-- Only creates new tables in the schema "noscova"; nothing existing is changed.
BEGIN;
CREATE TABLE "noscova"."pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"home_story_image_id" integer,
  	"home_story_year" numeric,
  	"home_feature_image_id" integer,
  	"home_vision_image_id" integer,
  	"contact_map_image_id" integer,
  	"contact_map_url" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
CREATE TABLE "noscova"."pages_locales" (
  	"home_intro_eyebrow" varchar,
  	"home_intro_title" varchar,
  	"home_intro_text" varchar,
  	"home_businesses_title" varchar,
  	"home_businesses_text" varchar,
  	"home_story_eyebrow" varchar,
  	"home_story_title" varchar,
  	"home_story_text" varchar,
  	"home_story_year_text" varchar,
  	"home_products_title" varchar,
  	"home_feature_eyebrow" varchar,
  	"home_feature_title" varchar,
  	"home_feature_text" varchar,
  	"home_feature_button" varchar,
  	"home_feature_link" varchar,
  	"home_services_eyebrow" varchar,
  	"home_services_title" varchar,
  	"home_services_text" varchar,
  	"home_vision_eyebrow" varchar,
  	"home_vision_title" varchar,
  	"home_vision_text" varchar,
  	"home_vision_button" varchar,
  	"home_projects_title" varchar,
  	"home_partners_title" varchar,
  	"home_news_eyebrow" varchar,
  	"home_news_title" varchar,
  	"home_cta_eyebrow" varchar,
  	"home_cta_title" varchar,
  	"home_cta_text" varchar,
  	"home_cta_button" varchar,
  	"businesses_hero_eyebrow" varchar,
  	"businesses_hero_title" varchar,
  	"businesses_hero_text" varchar,
  	"businesses_cta_eyebrow" varchar,
  	"businesses_cta_title" varchar,
  	"businesses_cta_text" varchar,
  	"businesses_cta_button" varchar,
  	"businesses_detail_eyebrow" varchar,
  	"businesses_detail_title" varchar,
  	"businesses_detail_products_eyebrow" varchar,
  	"businesses_detail_products_title" varchar,
  	"businesses_detail_cta_eyebrow" varchar,
  	"businesses_detail_cta_title" varchar,
  	"businesses_detail_cta_text" varchar,
  	"businesses_detail_cta_button" varchar,
  	"products_hero_eyebrow" varchar,
  	"products_hero_title" varchar,
  	"products_hero_text" varchar,
  	"products_services_eyebrow" varchar,
  	"products_services_title" varchar,
  	"products_cta_eyebrow" varchar,
  	"products_cta_title" varchar,
  	"products_cta_text" varchar,
  	"products_cta_button" varchar,
  	"projects_hero_eyebrow" varchar,
  	"projects_hero_title" varchar,
  	"projects_hero_text" varchar,
  	"projects_partners_eyebrow" varchar,
  	"projects_partners_title" varchar,
  	"projects_partners_text" varchar,
  	"projects_cta_eyebrow" varchar,
  	"projects_cta_title" varchar,
  	"projects_cta_text" varchar,
  	"projects_cta_button" varchar,
  	"news_hero_eyebrow" varchar,
  	"news_hero_title" varchar,
  	"news_hero_text" varchar,
  	"news_cta_eyebrow" varchar,
  	"news_cta_title" varchar,
  	"news_cta_button" varchar,
  	"contact_hero_eyebrow" varchar,
  	"contact_hero_title" varchar,
  	"contact_hero_text" varchar,
  	"contact_map_title" varchar,
  	"footer_tagline" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "noscova"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
ALTER TABLE "noscova"."pages" ADD CONSTRAINT "pages_home_story_image_id_media_id_fk" FOREIGN KEY ("home_story_image_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."pages" ADD CONSTRAINT "pages_home_feature_image_id_media_id_fk" FOREIGN KEY ("home_feature_image_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."pages" ADD CONSTRAINT "pages_home_vision_image_id_media_id_fk" FOREIGN KEY ("home_vision_image_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."pages" ADD CONSTRAINT "pages_contact_map_image_id_media_id_fk" FOREIGN KEY ("contact_map_image_id") REFERENCES "noscova"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "noscova"."pages_locales" ADD CONSTRAINT "pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "noscova"."pages"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "pages_home_story_home_story_image_idx" ON "noscova"."pages" USING btree ("home_story_image_id");
CREATE INDEX "pages_home_feature_home_feature_image_idx" ON "noscova"."pages" USING btree ("home_feature_image_id");
CREATE INDEX "pages_home_vision_home_vision_image_idx" ON "noscova"."pages" USING btree ("home_vision_image_id");
CREATE INDEX "pages_contact_map_contact_map_image_idx" ON "noscova"."pages" USING btree ("contact_map_image_id");
CREATE UNIQUE INDEX "pages_locales_locale_parent_id_unique" ON "noscova"."pages_locales" USING btree ("_locale","_parent_id");
CREATE INDEX "pages_locales_parent_id_idx" ON "noscova"."pages_locales" USING btree ("_parent_id");
COMMIT;
