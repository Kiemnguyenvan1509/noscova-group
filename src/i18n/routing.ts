import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "vi"],
  defaultLocale: "en",
  localePrefix: "always",
  // The pages carry hreflang tags themselves (src/lib/seo.ts); the header version would say http:// behind the reverse proxy.
  alternateLinks: false,
});
