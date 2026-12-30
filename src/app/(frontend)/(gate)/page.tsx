import Image from "next/image";

const LANGS = [
  { code: "en", label: "English" },
  { code: "vi", label: "Tiếng Việt" },
];

/** First screen at "/": logo and language choice in the middle of the page. */
export default function LanguageGate() {
  return (
    <main className="spotlight relative grid min-h-[100svh] grid-rows-[1fr_auto_1fr] justify-items-center overflow-clip">
      {/* Choosing a language always plays the welcome screen, also after the Back button. */}
      <script dangerouslySetInnerHTML={{ __html: "addEventListener('pageshow',function(){try{sessionStorage.removeItem('nv-loaded')}catch(e){}})" }} />

      <div className="row-start-2 flex flex-col items-center py-6">
        <h1 className="w-[76vw] sm:w-[clamp(270px,32vw,600px)] sm:portrait:w-[min(58vw,600px)]">
          <Image src="/images/logo.png" alt="NOSCOVA GROUP" width={1273} height={369} priority sizes="(max-width: 639px) 76vw, (orientation: portrait) 58vw, 32vw" className="h-auto w-full" />
        </h1>

        <nav aria-label="Language / Ngôn ngữ" className="mt-[6svh] flex gap-3.5 sm:mt-[7svh] sm:gap-6">
          {LANGS.map(({ code, label }) => (
            // Plain link on purpose: each language has its own <html>, so it needs a full page load.
            <a
              key={code}
              href={`/${code}`}
              lang={code}
              className="flex h-[50px] w-32 items-center justify-center rounded-full border border-gold/60 bg-base/55 text-base text-ivory gate-button sm:h-16 sm:w-[220px] sm:text-lg"
            >
              {label}
            </a>
          ))}
        </nav>
      </div>

      <footer className="row-start-3 self-end px-[clamp(20px,5vw,60px)] pb-8 text-[12.5px] text-gold sm:justify-self-start">{/* 8px right of the exact centre on phones: the client finds it better balanced */}<p className="translate-x-2 sm:translate-x-0">© {new Date().getFullYear()} NOSCOVA GROUP</p></footer>
    </main>
  );
}
