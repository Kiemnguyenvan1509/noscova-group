import Image from "next/image";
import { Icon } from "@/components/ui/Icon";

const FLAG = "h-5 w-[30px] shrink-0 rounded-[3px] ring-1 ring-white/20";

const FlagGB = () => (
  <svg aria-hidden viewBox="0 0 60 40" className={FLAG} preserveAspectRatio="xMidYMid slice">
    <clipPath id="gb"><path d="M30 20h30v20zv20H0zH0V0zV0h30z" /></clipPath>
    <path fill="#012169" d="M0 0h60v40H0z" />
    <path stroke="#fff" strokeWidth="8" d="m0 0 60 40m0-40L0 40" />
    <path stroke="#C8102E" strokeWidth="5" clipPath="url(#gb)" d="m0 0 60 40m0-40L0 40" />
    <path stroke="#fff" strokeWidth="13" d="M30 0v40M0 20h60" />
    <path stroke="#C8102E" strokeWidth="8" d="M30 0v40M0 20h60" />
  </svg>
);

const FlagVN = () => (
  <svg aria-hidden viewBox="0 0 30 20" className={FLAG}>
    <path fill="#DA251D" d="M0 0h30v20H0z" />
    <path fill="#FF0" d="m15 4 1.35 4.15h4.36l-3.53 2.56 1.35 4.15L15 12.3l-3.53 2.56 1.35-4.15-3.53-2.56h4.36z" />
  </svg>
);

const LANGS = [
  { code: "en", label: "English", Flag: FlagGB },
  { code: "vi", label: "Tiếng Việt", Flag: FlagVN },
];

/** First screen at "/": brand image on one half, language choice on the other. */
export default function LanguageGate() {
  return (
    <main className="grid min-h-[100svh] grid-rows-2 landscape:grid-cols-2 landscape:grid-rows-1">
      {/* Choosing a language always plays the welcome screen, also after the Back button. */}
      <script dangerouslySetInnerHTML={{ __html: "addEventListener('pageshow',function(){try{sessionStorage.removeItem('nv-loaded')}catch(e){}})" }} />
      <h1 className="sr-only">NOSCOVA GROUP</h1>

      <div className="relative overflow-hidden">
        <Image src="/images/partnership.webp" alt="" fill priority sizes="(orientation: landscape) 50vw, 100vw" className="object-cover object-[50%_38%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-base via-base/45 via-35% to-base/10" />
        <div className="absolute inset-x-0 bottom-[7%] flex justify-center landscape:bottom-[12%]">
          <Image src="/images/logo.png" alt="NOSCOVA" width={340} height={98} priority className="h-auto w-[210px] landscape:w-[clamp(180px,22vw,340px)]" />
        </div>
      </div>

      <nav aria-label="Language / Ngôn ngữ" className="spotlight flex flex-col items-center justify-center gap-4 border-t border-gold/40 px-6 landscape:gap-5 landscape:border-l landscape:border-t-0">
        {LANGS.map(({ code, label, Flag }) => (
          // Plain link on purpose: each language has its own <html>, so it needs a full page load.
          <a
            key={code}
            href={`/${code}`}
            lang={code}
            className="group flex min-h-[60px] w-full max-w-[360px] items-center gap-4 rounded-full border border-gold/60 px-7 text-[17px] text-ivory transition-colors duration-500 hover:border-gold hover:bg-gold hover:text-ink"
          >
            <span>{label}</span>
            <Flag />
            <Icon name="arrow" size={18} className="ml-auto text-gold transition duration-500 group-hover:translate-x-1 group-hover:text-ink" />
          </a>
        ))}
      </nav>
    </main>
  );
}
