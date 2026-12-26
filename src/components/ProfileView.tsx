import { useState } from 'react';
import { Check, Download, Save, User } from 'lucide-react';
import { LAUNCHER_ASSETS } from '../data/assets.ts';
import {
  buildLauncherConfigJson,
  buildSampSettingsIni,
  CHARACTER_ARCHETYPES,
  downloadTextFile,
} from '../data/horizonData.ts';
import type { Language, LauncherSettings } from '../types/launcher.ts';
import { playUiTone } from '../utils/sound.ts';

interface ProfileViewProps {
  language: Language;
  settings: LauncherSettings;
  onUpdateSettings: (patch: Partial<LauncherSettings>) => void;
}

const NICKNAME_REGEX = /^[A-Za-z0-9_]{3,24}$/;

export function ProfileView({ language, settings, onUpdateSettings }: ProfileViewProps) {
  const isAr = language === 'ar';
  const [nicknameInput, setNicknameInput] = useState(settings.nickname);
  const [savedNotice, setSavedNotice] = useState(false);

  const isValidNickname = NICKNAME_REGEX.test(nicknameInput);
  const hasUnderscore = nicknameInput.includes('_');

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidNickname) return;
    onUpdateSettings({ nickname: nicknameInput });
    playUiTone('confirm', settings.soundEffects);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="space-y-8 animate-fade-rise">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {isAr ? 'الملف الشخصي والهوية' : 'Player Profile & Identity'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
          {isAr
            ? 'تحفظ هذه الإعدادات محلياً في المتصفح وتُستخدم عند تصدير ملفات إعداد عميل SA-MP Mobile. المزامنة مع MySQL تتطلب ربط السيرفر الخلفي.'
            : 'Stored locally in your browser and included when exporting SA-MP Mobile configs. MySQL synchronization requires the game server backend.'}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        {/* Identity Form */}
        <div className="rounded-2xl border border-white/10 bg-[#10141c] p-6">
          <div className="flex items-center gap-4 border-b border-white/[0.08] pb-5">
            <img
              src={LAUNCHER_ASSETS.emblem}
              alt="Player crest"
              referrerPolicy="no-referrer"
              className="h-16 w-16 rounded-xl border border-white/15 object-cover"
            />
            <div className="min-w-0">
              <h3 className="truncate font-display text-xl font-bold text-white">
                {settings.nickname}
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400 font-mono tabular-nums">
                {settings.serverIp}:{settings.serverPort} · GTA-{settings.branch}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveNickname} className="mt-6 space-y-5">
            <div className="space-y-2">
              <label htmlFor="rp-nickname" className="block text-sm font-medium text-zinc-200">
                {isAr ? 'اسم الشخصية (SA-MP Nickname)' : 'Character Nickname (SA-MP)'}
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="rp-nickname"
                  type="text"
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  maxLength={24}
                  dir="ltr"
                  placeholder="First_Last"
                  className="min-h-[44px] flex-1 rounded-lg border border-white/12 bg-[#090b10] px-3.5 font-mono text-sm text-white placeholder:text-zinc-600 focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!isValidNickname}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-500 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  {savedNotice ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                  <span>
                    {savedNotice
                      ? isAr
                        ? 'تم الحفظ'
                        : 'Saved'
                      : isAr
                        ? 'حفظ الاسم'
                        : 'Save Nickname'}
                  </span>
                </button>
              </div>
              <p className={`text-xs ${isValidNickname ? 'text-zinc-400' : 'text-amber-300'}`}>
                {!isValidNickname
                  ? isAr
                    ? 'يُسمح بـ 3 إلى 24 حرفاً إنجليزياً أو أرقاماً أو شرطة سفلية (_) فقط.'
                    : 'Use 3–24 English letters, digits, or underscores (_).'
                  : !hasUnderscore
                    ? isAr
                      ? 'يفضل في سيرفرات RP استخدام صيغة الاسم الأول_اللقب (مثال: Tariq_AlHarbi).'
                      : 'RP servers typically require First_Last format (e.g., Tariq_AlHarbi).'
                    : isAr
                      ? 'صيغة صالحة للاتصال بسيرفر SA-MP.'
                      : 'Valid SA-MP RP nickname format.'}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="text-sm font-medium text-zinc-200">
                {isAr ? 'مسار الشخصية المفضل (تجهيز للانضمام)' : 'Preferred Role Archetype'}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CHARACTER_ARCHETYPES.map((arch) => {
                  const active = settings.characterArchetype === arch.id;
                  return (
                    <button
                      key={arch.id}
                      type="button"
                      onClick={() => {
                        onUpdateSettings({ characterArchetype: arch.id });
                        playUiTone('switch', settings.soundEffects);
                      }}
                      className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-sky-500/50 bg-sky-500/15 text-sky-200'
                          : 'border-white/10 bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:text-zinc-100'
                      }`}
                    >
                      {isAr ? arch.ar : arch.en}
                    </button>
                  );
                })}
              </div>
            </div>
          </form>
        </div>

        {/* Export & Config */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#10141c] p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-white">
              <User className="h-5 w-5 text-sky-400" />
              <h3 className="font-display text-lg font-semibold">
                {isAr ? 'تصدير ملفات الإعداد للعميل الأصلي' : 'Export Native Client Configs'}
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-zinc-400">
              {isAr
                ? 'حمّل إعداداتك الحالية بصيغة JSON أو INI لتضمينها مباشرة داخل عميل SA-MP Mobile على Android دون إعادة كتابتها يدوياً.'
                : 'Download your current launcher profile as JSON or INI to bundle directly into the native Android SA-MP Mobile client.'}
            </p>

            <pre
              dir="ltr"
              className="max-h-48 overflow-auto rounded-xl border border-white/[0.08] bg-[#090b10] p-3.5 font-mono text-[11px] leading-5 text-zinc-300"
            >
              {buildSampSettingsIni(settings)}
            </pre>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                downloadTextFile(
                  'samp_settings.ini',
                  buildSampSettingsIni(settings),
                  'text/plain;charset=utf-8',
                );
                playUiTone('confirm', settings.soundEffects);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-white/[0.08] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.14] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>samp_settings.ini</span>
            </button>

            <button
              type="button"
              onClick={() => {
                downloadTextFile(
                  'HORIZON_RP_CONFIG.json',
                  buildLauncherConfigJson(settings),
                  'application/json;charset=utf-8',
                );
                playUiTone('confirm', settings.soundEffects);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/12 bg-transparent px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.06] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>HORIZON_RP_CONFIG.json</span>
            </button>

            <a
              href="/api/download-project"
              download="horizon-rp-launcher.zip"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-sky-400"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isAr ? 'المشروع كامل ZIP' : 'Full Project ZIP'}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
