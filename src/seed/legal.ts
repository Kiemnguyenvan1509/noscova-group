/**
 * Seed the Privacy Policy / Terms of Use pop-ups if they are still empty.
 *   npm run seed:legal              → only fills empty content
 *   SEED_FORCE=1 npm run seed:legal → overwrites with the sample text
 */
import type { Payload } from "payload";
import { legal } from "../content/legal";

export async function seedLegal(payload: Payload, force = false) {
  const current = (await payload.findGlobal({ slug: "legal", locale: "vi", depth: 0 })) as { privacy?: unknown; cookieText?: string };
  if (current.privacy && current.cookieText && !force) return false;
  if (current.privacy && !force) {
    // older content: only add the cookie banner text, keep edited policies
    await payload.updateGlobal({ slug: "legal", locale: "en", context: { disableRevalidate: true }, data: { cookieText: legal.cookieText.en } });
    await payload.updateGlobal({ slug: "legal", locale: "vi", context: { disableRevalidate: true }, data: { cookieText: legal.cookieText.vi } });
    return true;
  }
  const ctx = { disableRevalidate: true };
  await payload.updateGlobal({ slug: "legal", locale: "en", context: ctx, data: { privacy: legal.privacy.en, terms: legal.terms.en, updated: legal.updated, cookieText: legal.cookieText.en } });
  await payload.updateGlobal({ slug: "legal", locale: "vi", context: ctx, data: { privacy: legal.privacy.vi, terms: legal.terms.vi, cookieText: legal.cookieText.vi } });
  return true;
}
