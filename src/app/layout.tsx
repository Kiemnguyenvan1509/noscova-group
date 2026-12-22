/**
 * Pass-through root layout. The real <html> documents live in
 * (frontend)/[locale]/layout.tsx (website) and (payload)/layout.tsx (CMS admin).
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
