import { RotateCcw, Volume2 } from 'lucide-react';
import { DEFAULT_SETTINGS, HORIZON_SERVER } from '../data/horizonData.ts';
import type {
  BranchId,
  GraphicsPreset,
  Language,
  LauncherSettings,
  VoiceMode,
} from '../types/launcher.ts';
import { playUiTone } from '../utils/sound.ts';
import { MicTester } from './MicTester.tsx';

interface SettingsViewProps {
  language: Language;
  settings: LauncherSettings;
  onUpdateSettings: (patch: Partial<LauncherSettings>) => void;
  onResetSettings: () => void;
}

export function SettingsView({
  language,
  settings,
  onUpdateSettings,
  onResetSettings,
}: SettingsViewProps) {
  const isAr = language === 'ar';

  const handleBranch = (branch: BranchId) => {
    onUpdateSettings({ branch });
    playUiTone('switch', settings.soundEffects);
  };

  const handleGraphics = (graphics: GraphicsPreset) => {
    onUpdateSettings({ graphics });
    playUiTone('switch', settings.soundEffects);
  };

  const handleVoiceMode = (voiceMode: VoiceMode) => {
    onUpdateSettings({ voiceMode });
    playUiTone('switch', settings.soundEffects);
  };

  return (
    <div className="space-y-8 animate-fade-rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {isAr ? 'إعدادات اللانشر والعميل' : 'Launcher & Client Settings'}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            {isAr
              ? 'جميع التغييرات تُحفظ تلقائياً وتُطبَّق على ملفات التصدير samp_settings.ini و HORIZON_RP_CONFIG.json.'
              : 'All changes persist automatically and carry over to exported samp_settings.ini and HORIZON_RP_CONFIG.json files.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetSettings();
            playUiTone('click', settings.soundEffects);
          }}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.09] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{isAr ? 'استعادة الافتراضي' : 'Reset Defaults'}</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Server Connection */}
        <div className="space-y-5 rounded-2xl border border-white/10 bg-[#10141c] p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-white">
              {isAr ? 'اتصال السيرفر' : 'Server Connection'}
            </h3>
            <button
              type="button"
              onClick={() => {
                onUpdateSettings({
                  serverIp: HORIZON_SERVER.ip,
                  serverPort: HORIZON_SERVER.port,
                  cachePath: HORIZON_SERVER.cachePath,
                });
                playUiTone('confirm', settings.soundEffects);
              }}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              {isAr ? 'إعادة 46.224.77.130:8899' : 'Use 46.224.77.130:8899'}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <label className="block space-y-1.5 text-xs text-zinc-400">
              <span>{isAr ? 'عنوان IP' : 'Server IP'}</span>
              <input
                type="text"
                dir="ltr"
                value={settings.serverIp}
                onChange={(e) => onUpdateSettings({ serverIp: e.target.value.trim() })}
                className="min-h-[42px] w-full rounded-lg border border-white/12 bg-[#090b10] px-3 font-mono text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-xs text-zinc-400">
              <span>{isAr ? 'المنفذ (Port)' : 'Port'}</span>
              <input
                type="number"
                dir="ltr"
                min={1024}
                max={65535}
                value={settings.serverPort}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (Number.isFinite(next)) {
                    onUpdateSettings({ serverPort: Math.max(1024, Math.min(65535, next)) });
                  }
                }}
                className="min-h-[42px] w-full rounded-lg border border-white/12 bg-[#090b10] px-3 font-mono text-sm text-white tabular-nums focus:border-sky-500 focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5 text-xs text-zinc-400">
            <span>{isAr ? 'مسار الكاش في Android' : 'Android Cache Path'}</span>
            <input
              type="text"
              dir="ltr"
              value={settings.cachePath}
              onChange={(e) => onUpdateSettings({ cachePath: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-white/12 bg-[#090b10] px-3 font-mono text-xs text-zinc-200 focus:border-sky-500 focus:outline-none"
            />
          </label>

          <div className="space-y-2">
            <span className="block text-xs text-zinc-400">
              {isAr ? 'إصدار عميل SA-MP Mobile' : 'SA-MP Mobile Branch'}
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#090b10] p-1">
              {(['2.10', '2.11'] as const).map((branch) => {
                const active = settings.branch === branch;
                return (
                  <button
                    key={branch}
                    type="button"
                    onClick={() => handleBranch(branch)}
                    className={`min-h-[40px] rounded-md px-3 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-500 text-zinc-950 font-semibold'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {branch === '2.10' ? 'GTA-2.10 (ARM32/64)' : 'GTA-2.11 (ARM64 · 16KB)'}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-sm text-zinc-200">
            <span>{isAr ? 'فحص حالة السيرفر تلقائياً عند الفتح' : 'Auto-query server status on load'}</span>
            <input
              type="checkbox"
              checked={settings.autoQuery}
              onChange={(e) => onUpdateSettings({ autoQuery: e.target.checked })}
              className="h-4 w-4 accent-sky-500"
            />
          </label>
        </div>

        {/* Graphics & UI */}
        <div className="space-y-5 rounded-2xl border border-white/10 bg-[#10141c] p-6">
          <h3 className="font-display text-lg font-semibold text-white">
            {isAr ? 'الأداء والواجهة' : 'Performance & Interface'}
          </h3>

          <div className="space-y-2">
            <span className="block text-xs text-zinc-400">
              {isAr ? 'جودة الرسوميات المستهدفة على Android' : 'Target Android Graphics Preset'}
            </span>
            <div className="grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-[#090b10] p-1">
              {(
                [
                  { id: 'performance', ar: 'أداء', en: 'Performance' },
                  { id: 'balanced', ar: 'متوازن', en: 'Balanced' },
                  { id: 'high', ar: 'عالي', en: 'High' },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleGraphics(preset.id)}
                  className={`min-h-[38px] rounded-md px-2 text-xs font-medium transition-colors cursor-pointer ${
                    settings.graphics === preset.id
                      ? 'bg-sky-500 text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {isAr ? preset.ar : preset.en}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs text-zinc-400">
              {isAr ? 'الحد الأقصى للإطارات (FPS Limit)' : 'FPS Limit'}
            </span>
            <div className="grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-[#090b10] p-1">
              {([30, 60, 90] as const).map((fps) => (
                <button
                  key={fps}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ fpsLimit: fps });
                    playUiTone('switch', settings.soundEffects);
                  }}
                  className={`min-h-[38px] rounded-md font-mono text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    settings.fpsLimit === fps
                      ? 'bg-white text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {fps} FPS
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs text-zinc-400">
              {isAr ? 'لغة الواجهة واتجاهها' : 'Interface Language & Direction'}
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#090b10] p-1">
              {(
                [
                  { id: 'ar', label: 'العربية (RTL)' },
                  { id: 'en', label: 'English (LTR)' },
                ] as const
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ language: lang.id });
                    playUiTone('switch', settings.soundEffects);
                  }}
                  className={`min-h-[38px] rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    settings.language === lang.id
                      ? 'bg-sky-500 text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
            <label className="flex flex-1 cursor-pointer items-center justify-between gap-3 text-sm text-zinc-200">
              <span>{isAr ? 'المؤثرات الصوتية للواجهة' : 'UI sound effects'}</span>
              <input
                type="checkbox"
                checked={settings.soundEffects}
                onChange={(e) => onUpdateSettings({ soundEffects: e.target.checked })}
                className="h-4 w-4 accent-sky-500"
              />
            </label>
            <button
              type="button"
              onClick={() => playUiTone('confirm', true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/12 px-3 text-xs text-zinc-200 hover:bg-white/[0.06] cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5 text-sky-400" />
              <span>{isAr ? 'تجربة' : 'Test'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Voice Chat & Real Mic Tester */}
      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#10141c] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              {isAr ? 'إعدادات المايك والصوت (SAMPVoice)' : 'Voice Chat & Microphone'}
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              {isAr
                ? 'اختبر إذن المايك الفعلي واضبط وضع Push-To-Talk.'
                : 'Test real microphone consent and configure Push-To-Talk behavior.'}
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-zinc-200">
            <span>{isAr ? 'تفعيل الصوت' : 'Enable Voice'}</span>
            <input
              type="checkbox"
              checked={settings.voiceEnabled}
              onChange={(e) => onUpdateSettings({ voiceEnabled: e.target.checked })}
              className="h-4 w-4 accent-sky-500"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <span className="block text-xs text-zinc-400">
              {isAr ? 'وضع التحدث' : 'Activation Mode'}
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#090b10] p-1">
              {(
                [
                  { id: 'ptt', ar: 'Push To Talk', en: 'Push To Talk' },
                  { id: 'open', ar: 'مفتوح', en: 'Open Mic' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleVoiceMode(m.id)}
                  className={`min-h-[38px] rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    settings.voiceMode === m.id
                      ? 'bg-sky-500 text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {isAr ? m.ar : m.en}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5 text-xs text-zinc-400">
            <span>{isAr ? 'زر Push-To-Talk المفضل' : 'Preferred PTT Key / Label'}</span>
            <input
              type="text"
              dir="ltr"
              maxLength={12}
              value={settings.pttKey}
              onChange={(e) =>
                onUpdateSettings({ pttKey: e.target.value.toUpperCase() || DEFAULT_SETTINGS.pttKey })
              }
              className="min-h-[46px] w-full rounded-lg border border-white/12 bg-[#090b10] px-3 font-mono text-sm text-white focus:border-sky-500 focus:outline-none"
            />
          </label>
        </div>

        <MicTester
          language={language}
          voiceEnabled={settings.voiceEnabled}
          voiceMode={settings.voiceMode}
          pttKey={settings.pttKey}
        />
      </div>
    </div>
  );
}
