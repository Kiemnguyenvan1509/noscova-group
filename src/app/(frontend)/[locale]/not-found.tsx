import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="spotlight grid min-h-[80vh] place-items-center pt-[var(--header-h)] text-center">
      <div className="container-x">
        <p aria-hidden className="outline-num text-[clamp(140px,22vw,300px)]">404</p>
        <h1 className="-mt-6 text-[44px] text-ivory">Page not found</h1>
        <p className="copy-center mt-4 text-silver">The page you are looking for has moved or no longer exists.</p>
        <div className="mt-10"><Button href="/">Back to home</Button></div>
      </div>
    </section>
  );
}
