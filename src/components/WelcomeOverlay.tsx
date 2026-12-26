import { ArrowLeft, ArrowRight, Globe } from 'lucide-react';
import { LAUNCHER_ASSETS } from '../data/assets.ts';
import { HORIZON_SERVER } from '../data/horizonData.ts';
import type { Language } from '../types/launcher.ts';

interface WelcomeOverlayProps {
  language: Language;
  onToggleLanguage: () => void;
  onEnter: () => void;
}

export function WelcomeOverlay({
  language,
  onToggleLanguage,
  onEnter,
}: WelcomeOverlayProps) {
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#090b10]"
      role="dialog"
      aria-modal="true"
      aria-label="HORIZON RP Welcome"
    >
      {/* Background artwork */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={LAUNCHER_ASSETS.sunsetWelcome}
          alt="Coastal Los Santos skyline at dusk"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover animate-ken-burns opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090b10] via-[#090b10]/55 to-[#090b10]/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090b10]/90 via-[#090b10]/40 to-transparent" />
      </div>

      {/* Top minimal bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <span className="font-display text-sm font-semibold tracking-wider text-zinc-200 whitespace-nowrap shrink-0">
          HORIZON RP
        </span>
        <button
          type="button"
          onClick={onToggleLanguage}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/35 px-3.5 py-2 text-xs font-medium text-zinc-100 backdrop-blur-md transition-colors hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Globe className="h-3.5 w-3.5 text-sky-400" />
          <span>{isAr ? 'English' : 'العربية'}</span>
        </button>
      </div>

      {/* Center hero focus */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 text-center animate-fade-rise">
        <div className="mb-6 h-24 w-24 overflow-hidden rounded-2xl border border-white/15 bg-[#090b10] shadow-2xl shadow-black/60 sm:h-28 sm:w-28">
          <img
            src={LAUNCHER_ASSETS.emblem}
            alt="HORIZON RP Emblem"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
          HORIZON RP
        </h1>

        <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
          {isAr
            ? 'تجربة لانشر SA-MP Mobile مستوحاة من FiveM، بهوية أصلية، وربط مباشر مع بيانات السيرفر، وإعدادات جاهزة للهواتف.'
            : 'A FiveM-inspired SA-MP Mobile launcher experience with original visual identity, live UDP server probing, and Android-ready configs.'}
        </p>

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={onEnter}
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-sky-500 px-8 py-3 text-sm font-semibold text-zinc-950 transition-all hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{isAr ? 'دخول إلى اللانشر' : 'Enter Launcher'}</span>
            <ArrowIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-zinc-400 font-mono tabular-nums">
          <span>{HORIZON_SERVER.address}</span>
          <span aria-hidden="true">·</span>
          <span>SA-MP Mobile 2.10 / 2.11</span>
        </div>
      </div>

      {/* Bottom quiet line */}
      <div className="relative z-10 flex items-center justify-center px-6 py-5 text-xs text-zinc-500">
        <span>
          {isAr
            ? 'HORIZON RP — هوية مستقلة متوافقة مع بنية SA-MP Mobile'
            : 'HORIZON RP — Independent identity built for SA-MP Mobile'}
        </span>
      </div>
    </div>
  );
}
