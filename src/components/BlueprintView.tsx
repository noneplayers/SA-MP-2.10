import { AlertTriangle, ArrowUpRight, CheckCircle2, Download, GitBranch, Terminal } from 'lucide-react';
import { RP_SYSTEM_MODULES, TECHNICAL_AUDIT } from '../data/horizonData.ts';
import { CLIENT_VERSIONS, UPSTREAM_REPO } from '../data/repoData.ts';
import type { Language, TechnicalItem } from '../types/launcher.ts';
import { CopyButton } from './CopyButton.tsx';
import { DonateSection } from './DonateSection.tsx';
import { SourceBrowser } from './SourceBrowser.tsx';

interface BlueprintViewProps {
  language: Language;
}

const STATUS_META: Record<
  TechnicalItem['status'],
  { ar: string; en: string; colorClass: string }
> = {
  ready: {
    ar: 'منفّذ ويعمل',
    en: 'Implemented',
    colorClass: 'text-emerald-400',
  },
  requires_branch: {
    ar: 'يتطلب فرع الكود الأصلي',
    en: 'Requires source branch',
    colorClass: 'text-amber-300',
  },
  requires_server: {
    ar: 'يتطلب السيرفر / Plugin',
    en: 'Requires server backend',
    colorClass: 'text-sky-300',
  },
  engine_limit: {
    ar: 'قيد تقني وقانوني',
    en: 'Engine & legal constraint',
    colorClass: 'text-amber-300',
  },
};

export function BlueprintView({ language }: BlueprintViewProps) {
  const isAr = language === 'ar';

  return (
    <div className="space-y-12 animate-fade-rise">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {isAr ? 'التقرير التقني وحالة المستودع' : 'Technical Report & Repository'}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-400">
            {isAr
              ? 'ملخص صريح ودقيق لما تم تنفيذه فعلياً داخل هذا المشروع وما يتطلب جلب فروع GTA-2.10 / GTA-2.11 أو ملفات سيرفر SA-MP / open.mp وMySQL.'
              : 'An accurate summary of what is implemented inside this project and what requires the GTA-2.10 / GTA-2.11 native branches or the SA-MP / open.mp MySQL server backend.'}
          </p>
        </div>

        <a
          href="/api/download-project"
          download="horizon-rp-launcher.zip"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-sky-400 whitespace-nowrap"
        >
          <Download className="h-4 w-4" />
          <span>{isAr ? 'تنزيل المشروع ZIP' : 'Download Project ZIP'}</span>
        </a>
      </div>

      {/* Audit table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#10141c]">
        <div className="divide-y divide-white/[0.07]">
          {TECHNICAL_AUDIT.map((item) => {
            const meta = STATUS_META[item.status];
            return (
              <div key={item.id} className="grid gap-4 p-5 lg:grid-cols-[260px_1fr]">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-white">{item.title[language]}</h3>
                  <div className={`flex items-center gap-1.5 text-xs font-medium ${meta.colorClass}`}>
                    {item.status === 'ready' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{isAr ? meta.ar : meta.en}</span>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm">
                  <p className="leading-relaxed text-zinc-300">{item.detail[language]}</p>
                  <p className="text-xs text-zinc-500">{item.actionHint[language]}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Native branches clone cards */}
      <div className="space-y-4">
        <h3 className="font-display text-xl font-semibold text-white">
          {isAr ? 'فروع الكود الأصلي المطلوبة لبناء APK' : 'Native Source Branches for APK Builds'}
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {CLIENT_VERSIONS.map((version) => {
            const cmd = `git clone -b ${version.branch} https://github.com/${UPSTREAM_REPO}.git`;
            return (
              <div
                key={version.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#10141c] p-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                      <GitBranch className="h-4 w-4 text-sky-400" />
                      <span>{version.name}</span>
                    </div>
                    <span className="font-mono text-xs text-zinc-400">{version.architecture}</span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    {version.hookLibrary} · {version.pageSize} · {version.cachePath}
                  </p>
                </div>

                <div className="space-y-3">
                  <div
                    dir="ltr"
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#090b10] px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-zinc-300">
                      <Terminal className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                      <span className="truncate">{cmd}</span>
                    </div>
                    <CopyButton value={cmd} label="Copy" />
                  </div>

                  <a
                    href={version.branchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300"
                  >
                    <span>
                      {isAr ? `فتح فرع ${version.branch} على GitHub` : `Open ${version.branch} on GitHub`}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RP Systems Checklist */}
      <div className="space-y-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-white">
            {isAr ? 'مخطط أنظمة RP المطلوبة على جانب السيرفر' : 'Planned Server-Side RP Modules'}
          </h3>
          <p className="mt-1 text-sm text-zinc-400">
            {isAr
              ? 'هذه الأنظمة تُبنى داخل كود السيرفر (Pawn / open.mp + MySQL) وترتبط بالعميل عبر بروتوكول SA-MP.'
              : 'These modules belong in the server gamemode (Pawn / open.mp + MySQL) and communicate with the client over SA-MP.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {RP_SYSTEM_MODULES.map((mod) => (
            <div
              key={mod.id}
              className="rounded-xl border border-white/[0.08] bg-[#10141c] px-4 py-3 text-sm font-medium text-zinc-200"
            >
              {isAr ? mod.ar : mod.en}
            </div>
          ))}
        </div>
      </div>

      {/* Original imported repo files + Donate */}
      <SourceBrowser />
      <DonateSection />
    </div>
  );
}
