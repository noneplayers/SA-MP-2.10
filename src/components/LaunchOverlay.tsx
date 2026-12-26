import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import { LAUNCHER_ASSETS } from '../data/assets.ts';
import {
  buildSampSettingsIni,
  downloadTextFile,
} from '../data/horizonData.ts';
import type { Language, LauncherSettings, ServerQueryStatus } from '../types/launcher.ts';
import { CopyButton } from './CopyButton.tsx';

interface LaunchOverlayProps {
  open: boolean;
  language: Language;
  settings: LauncherSettings;
  status: ServerQueryStatus | null;
  onQueryServer: () => Promise<ServerQueryStatus | null>;
  onClose: () => void;
}

type LaunchStage = 'validating' | 'querying' | 'ready';

export function LaunchOverlay({
  open,
  language,
  settings,
  status,
  onQueryServer,
  onClose,
}: LaunchOverlayProps) {
  const isAr = language === 'ar';
  const [stage, setStage] = useState<LaunchStage>('validating');
  const [progress, setProgress] = useState(18);
  const [latestResult, setLatestResult] = useState<ServerQueryStatus | null>(status);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setStage('validating');
    setProgress(24);
    setLatestResult(status);

    const runSequence = async () => {
      await new Promise((r) => window.setTimeout(r, 420));
      if (cancelled) return;
      setStage('querying');
      setProgress(62);

      const queried = await onQueryServer();
      if (cancelled) return;
      if (queried) {
        setLatestResult(queried);
      }

      await new Promise((r) => window.setTimeout(r, 320));
      if (cancelled) return;
      setStage('ready');
      setProgress(100);
    };

    void runSequence();

    return () => {
      cancelled = true;
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  const address = `${settings.serverIp}:${settings.serverPort}`;
  const sampUri = `samp://${address}`;
  const effectiveStatus = latestResult ?? status;

  const handleDownloadIni = () => {
    downloadTextFile('samp_settings.ini', buildSampSettingsIni(settings), 'text/plain;charset=utf-8');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b10]/90 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'جاري التحضير للاتصال بالسيرفر' : 'Preparing Server Connection'}
    >
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/12 bg-[#0d1118] shadow-2xl shadow-black/70">
        {/* Background banner */}
        <div className="relative h-40 w-full overflow-hidden">
          <img
            src={LAUNCHER_ASSETS.nightHero}
            alt="Los Santos night highway"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d1118] via-[#0d1118]/55 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="absolute end-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/50 text-zinc-200 backdrop-blur-sm transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-4 start-6 flex items-center gap-3">
            <img
              src={LAUNCHER_ASSETS.emblem}
              alt="HORIZON RP"
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-xl border border-white/15 object-cover"
            />
            <div>
              <h2 className="font-display text-xl font-bold text-white">HORIZON RP</h2>
              <p className="font-mono text-xs text-zinc-300 tabular-nums">{address}</p>
            </div>
          </div>
        </div>

        <div className="space-y-5 p-6">
          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="flex items-center gap-2 font-medium text-zinc-200">
                {stage !== 'ready' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                )}
                {stage === 'validating' &&
                  (isAr ? 'التحقق من ملف الإعداد واسم الشخصية...' : 'Validating profile and endpoint config...')}
                {stage === 'querying' &&
                  (isAr ? 'فحص استجابة السيرفر عبر UDP Query...' : 'Probing server via SA-MP UDP Query...')}
                {stage === 'ready' &&
                  (isAr ? 'جاهز للتمرير إلى عميل SA-MP Mobile' : 'Ready to hand off to SA-MP Mobile')}
              </span>
              <span className="font-mono tabular-nums text-zinc-300">{progress}%</span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="relative h-full rounded-full bg-gradient-to-r from-sky-500 to-amber-400 transition-all duration-500"
                style={{ width: `${progress}%` }}
              >
                {stage !== 'ready' && (
                  <div className="animate-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                )}
              </div>
            </div>
          </div>

          {/* Live UDP Probe Outcome */}
          {stage === 'ready' && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                effectiveStatus?.reachable
                  ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                  : 'border-amber-500/30 bg-amber-500/[0.06]'
              }`}
            >
              <div className="flex items-start gap-3">
                {effectiveStatus?.reachable ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                )}
                <div className="space-y-1.5">
                  <p className="font-medium text-white">
                    {effectiveStatus?.reachable
                      ? isAr
                        ? 'السيرفر استجاب عبر UDP'
                        : 'Server responded to UDP query'
                      : isAr
                        ? 'لم يصل رد UDP من السيرفر داخل هذه البيئة'
                        : 'No UDP response received in this environment'}
                  </p>
                  <p className="text-xs leading-relaxed text-zinc-300">
                    {effectiveStatus?.reachable
                      ? `${effectiveStatus.hostname ?? address} · ${effectiveStatus.players ?? 0}/${effectiveStatus.maxPlayers ?? 0} ${isAr ? 'لاعب' : 'players'} · ${effectiveStatus.pingMs ?? '-'} ms`
                      : effectiveStatus?.message ??
                        (isAr
                          ? 'قد يكون السيرفر متوقفاً مؤقتاً أو قد تحجب بيئة الاستضافة حركة UDP الخارجية.'
                          : 'The server may be offline or outbound UDP traffic may be restricted by the hosting sandbox.')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Profile summary strip */}
          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
              <div className="text-zinc-500">{isAr ? 'الشخصية' : 'Nickname'}</div>
              <div className="mt-1 truncate font-mono text-zinc-100">{settings.nickname}</div>
            </div>
            <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
              <div className="text-zinc-500">{isAr ? 'الفرع المستهدف' : 'Target Branch'}</div>
              <div className="mt-1 font-mono text-zinc-100">GTA-{settings.branch}</div>
            </div>
            <div className="col-span-2 rounded-lg border border-white/[0.08] bg-white/[0.02] p-3 sm:col-span-1">
              <div className="text-zinc-500">{isAr ? 'مسار الكاش' : 'Cache Path'}</div>
              <div className="mt-1 truncate font-mono text-zinc-100">{settings.cachePath}</div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-zinc-400">
            {isAr
              ? 'ملاحظة: المتصفح لا يستطيع تشغيل APK أندرويد مباشرة. على جهاز Android المثبّت عليه SA-MP Mobile، استخدم رابط samp:// أو استورد ملف samp_settings.ini.'
              : 'Note: A web browser cannot directly execute an Android APK. On an Android device with SA-MP Mobile installed, use the samp:// URI or import samp_settings.ini.'}
          </p>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={sampUri}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-sky-400 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{isAr ? 'فتح عبر samp://' : 'Open via samp://'}</span>
            </a>

            <button
              type="button"
              onClick={handleDownloadIni}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/12 bg-white/[0.05] px-4 py-2 text-xs font-medium text-zinc-100 transition-colors hover:bg-white/[0.1] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isAr ? 'تحميل samp_settings.ini' : 'Download samp_settings.ini'}</span>
            </button>

            <CopyButton value={address} label={isAr ? 'نسخ IP:PORT' : 'Copy IP:PORT'} className="min-h-[42px]" />

            <button
              type="button"
              onClick={async () => {
                setStage('querying');
                setProgress(68);
                const r = await onQueryServer();
                if (r) setLatestResult(r);
                setStage('ready');
                setProgress(100);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/12 bg-transparent px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{isAr ? 'إعادة الفحص' : 'Retry'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
