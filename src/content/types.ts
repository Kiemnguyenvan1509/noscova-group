// Content types mirror the planned Payload CMS collections so the data layer
// can later be swapped from local files to the CMS without touching the UI.

export type L = { en: string; vi: string };

/** Optional Google/Facebook texts typed in the admin; empty = use the title, short text and cover photo. */
export type Seo = { title: L; description: L; image: L };

export type Partner = { name: string; website?: string; logo?: string };

export type Business = {
  slug: string;
  index: string;
  title: L;
  short: L;
  description: L;
  capabilities: L[];
  /** Optional disclaimer shown on the business and its product pages. */
  notice?: L;
  image: string;
  seo?: Seo;
};

export type Product = {
  slug: string;
  business: string; // Business slug
  name: string;
  category: L;
  short: L;
  description: L;
  specs: { label: L; value: L }[];
  image: string;
  /** Extra photos shown after the cover in the product slider. */
  gallery?: string[];
  /** Choices on the product page; empty = the block is hidden. */
  variants?: { name: L; image?: string }[];
  colors?: { name: L; hex: string; image?: string }[];
  featured?: boolean;
  seo?: Seo;
};

export type Review = {
  id: string;
  name: string;
  role: L;
  quote: L;
  rating?: number; // 1–5
  /** the reviewed product; none = the brand. No slug while the product is not on the website. */
  product?: { name: string; slug?: string };
  photo?: string;
};

export type Service = { icon: "consult" | "train" | "shield" | "truck"; title: L; text: L };

export type Project = {
  slug: string;
  category: L;
  year: string;
  title: L;
  excerpt: L;
  image: string;
};

export type Post = {
  slug: string;
  category: L;
  date: string; // ISO
  title: L;
  excerpt: L;
  /** Seed source: plain paragraphs. From the CMS: Lexical rich text per locale. */
  body?: L[];
  content?: { en?: unknown; vi?: unknown };
  image: string;
  featured?: boolean;
  seo?: Seo;
};

export type Settings = {
  email: string;
  hotline: string;
  address: L;
  hours: L;
  social: { label: string; name: string; href: string }[];
  heroSlides: { image: string; eyebrow: L; title: L; text: L; hasLogo: boolean }[];
  stats: { value: number; suffix: string; label: L }[];
  /** Analytics IDs — only loaded after the visitor accepts analytics cookies. */
  ga4Id?: string;
  gtmId?: string;
};

type Head = { eyebrow: L; title: L };
/** "About us" page, edited in /admin/ve-chung-toi. */
export type AboutContent = {
  hero: Head & { text: L; image: string };
  story: Head & { text: L; image: string; stats: { value: number; suffix: string; label: L }[] };
  vision: Head;
  values: { n: string; title: L; text: L }[];
  journey: Head;
  team: Head & { text: L };
  cta: Head & { text: L; button: L };
};

export type Leader = { name: string; role: L; image: string };
export type Milestone = { year: string; text: L };
