-- Banner slides: "the photo shows the logo" switch (small centred title). On for the logo wall, off for the others.
BEGIN;
ALTER TABLE "noscova"."site_settings_hero_slides" ADD COLUMN "has_logo" boolean DEFAULT false;
UPDATE "noscova"."site_settings_hero_slides" s SET "has_logo" = true
  FROM "noscova"."media" m WHERE m."id" = s."image_id" AND m."filename" LIKE 'hero-wall%';
COMMIT;
