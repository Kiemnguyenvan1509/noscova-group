import Image from "next/image";

const LANGS = [
  { code: "en", label: "English" },
  { code: "vi", label: "Tiếng Việt" },
];

/** First screen at "/": logo, language choice, and the group name faintly in the background. */
export default function LanguageGate() {
  return (
    <main className="spotlight relative flex min-h-[100svh] flex-col items-center overflow-clip pt-[25svh] sm:pt-[21svh]">
      {/* Choosing a language always plays the welcome screen, also after the Back button. */}
      <script dangerouslySetInnerHTML={{ __html: "addEventListener('pageshow',function(){try{sessionStorage.removeItem('nv-loaded')}catch(e){}})" }} />

      <div
        aria-hidden
        className="font-display pointer-events-none absolute inset-x-0 bottom-[12svh] select-none bg-gradient-to-b from-gold/15 to-gold/[0.035] bg-clip-text py-[0.06em] text-center text-[19.6vw] leading-[0.86] tracking-[0.03em] text-transparent sm:bottom-[11svh] sm:whitespace-nowrap sm:text-[11vw] sm:leading-[0.8]"
      >
        NOSCOVA GROUP
      </div>

      <h1 className="relative w-[76vw] sm:w-[clamp(270px,32vw,600px)] sm:portrait:w-[min(58vw,600px)]">
        <Image src="/images/logo.png" alt="NOSCOVA GROUP" width={1273} height={369} priority sizes="(max-width: 639px) 76vw, (orientation: portrait) 58vw, 32vw" className="h-auto w-full" />
      </h1>

      <nav aria-label="Language / Ngôn ngữ" className="relative mt-[8svh] flex gap-3.5 sm:mt-[9.5svh] sm:gap-6">
        {LANGS.map(({ code, label }) => (
          // Plain link on purpose: each language has its own <html>, so it needs a full page load.
          <a
            key={code}
            href={`/${code}`}
            lang={code}
            className="flex h-[50px] w-32 items-center justify-center rounded-full border border-gold/60 bg-base/55 text-base text-ivory transition-colors duration-500 hover:border-gold hover:bg-gold hover:text-ink sm:h-16 sm:w-[220px] sm:text-lg"
          >
            {label}
          </a>
        ))}
      </nav>

      <footer className="relative mt-auto pb-[4.4svh] pt-10 text-xs tracking-[0.16em] text-silver sm:text-sm">© {new Date().getFullYear()} NOSCOVA GROUP</footer>
    </main>
  );
}
