import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  GitBranch,
  Globe,
  Loader2,
  Play,
  RefreshCw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { LAUNCHER_ASSETS } from './data/assets.ts';
import { DEFAULT_SETTINGS, HORIZON_SERVER, NEWS_ARTICLES } from './data/horizonData.ts';
import { DISCLAIMER_TEXT, TELEGRAM_NEWS_URL } from './data/repoData.ts';
import type {
  LauncherSection,
  LauncherSettings,
  ServerQueryStatus,
} from './types/launcher.ts';
import { playUiTone } from './utils/sound.ts';
import { BlueprintView } from './components/BlueprintView.tsx';
import { CopyButton } from './components/CopyButton.tsx';
import { LaunchOverlay } from './components/LaunchOverlay.tsx';
import { NewsView } from './components/NewsView.tsx';
import { ProfileView } from './components/ProfileView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { WelcomeOverlay } from './components/WelcomeOverlay.tsx';

const STORAGE_KEY = 'horizon_rp_launcher_settings_v1';

function loadInitialSettings(): LauncherSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<LauncherSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      serverPort:
        typeof parsed.serverPort === 'number' && parsed.serverPort >= 1024 && parsed.serverPort <= 65535
          ? parsed.serverPort
          : DEFAULT_SETTINGS.serverPort,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [settings, setSettings] = useState<LauncherSettings>(loadInitialSettings);
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeSection, setActiveSection] = useState<LauncherSection>('home');
  const [launchOpen, setLaunchOpen] = useState(false);

  const [serverStatus, setServerStatus] = useState<ServerQueryStatus | null>(null);
  const [querying, setQuerying] = useState(false);

  const isAr = settings.language === 'ar';
  const serverAddress = `${settings.serverIp}:${settings.serverPort}`;

  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [settings.language, isAr]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues
    }
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<LauncherSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS, language: settings.language });
  }, [settings.language]);

  const queryServer = useCallback(async (): Promise<ServerQueryStatus | null> => {
    setQuerying(true);
    try {
      const params = new URLSearchParams({
        host: settings.serverIp,
        port: String(settings.serverPort),
      });
      const res = await fetch(`/api/server-status?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = (await res.json()) as ServerQueryStatus;
      setServerStatus(data);
      return data;
    } catch {
      const fallback: ServerQueryStatus = {
        reachable: false,
        host: settings.serverIp,
        port: settings.serverPort,
        checkedAt: new Date().toISOString(),
        pingMs: null,
        passwordProtected: null,
        players: null,
        maxPlayers: null,
        hostname: null,
        gamemode: null,
        language: null,
        rules: null,
        reason: 'network_error',
        message: 'Could not reach the local status query endpoint.',
      };
      setServerStatus(fallback);
      return fallback;
    } finally {
      setQuerying(false);
    }
  }, [settings.serverIp, settings.serverPort]);

  useEffect(() => {
    if (settings.autoQuery) {
      void queryServer();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleNavigate = (section: LauncherSection) => {
    setActiveSection(section);
    playUiTone('switch', settings.soundEffects);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlay = () => {
    playUiTone('launch', settings.soundEffects);
    setLaunchOpen(true);
  };

  const navItems: { id: LauncherSection; ar: string; en: string }[] = [
    { id: 'home', ar: 'الرئيسية', en: 'Home' },
    { id: 'news', ar: 'الأخبار', en: 'News' },
    { id: 'profile', ar: 'الملف الشخصي', en: 'Profile' },
    { id: 'settings', ar: 'الإعدادات', en: 'Settings' },
    { id: 'blueprint', ar: 'التقرير التقني', en: 'Technical' },
  ];

  return (
    <div className="min-h-screen bg-[#090b10] text-[#edf0f5]">
      {showWelcome && (
        <WelcomeOverlay
          language={settings.language}
          onToggleLanguage={() => {
            updateSettings({ language: isAr ? 'en' : 'ar' });
            playUiTone('switch', settings.soundEffects);
          }}
          onEnter={() => {
            playUiTone('launch', settings.soundEffects);
            setShowWelcome(false);
          }}
        />
      )}

      {/* Top Bar Contract: 3 clean zones */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090b10]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single wordmark element */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            HORIZON RP
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            className="hidden items-center gap-6 md:flex"
            aria-label={isAr ? 'التنقل الرئيسي' : 'Primary navigation'}
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-white' : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {isAr ? item.ar : item.en}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-sky-500" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={handlePlay}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>PLAY</span>
          </button>
        </div>

        {/* Mobile compact nav row */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-white/[0.06] px-3 py-1.5 md:hidden">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`min-h-[34px] rounded-md px-3 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-white/10 text-white' : 'text-zinc-400'
                }`}
              >
                {isAr ? item.ar : item.en}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {activeSection === 'home' && (
          <div className="space-y-12 animate-fade-rise">
            {/* Hero Showcase */}
            <section className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#0d1118]">
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <img
                  src={LAUNCHER_ASSETS.nightHero}
                  alt="Night coastal freeway overlooking downtown skyline"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover animate-ken-burns opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090b10] via-[#090b10]/55 to-[#090b10]/30" />
                <div
                  className={`absolute inset-0 ${
                    isAr
                      ? 'bg-gradient-to-l from-[#090b10]/92 via-[#090b10]/65 to-transparent'
                      : 'bg-gradient-to-r from-[#090b10]/92 via-[#090b10]/65 to-transparent'
                  }`}
                />
              </div>

              <div className="relative z-10 grid items-end gap-8 p-6 sm:p-10 lg:grid-cols-[1.35fr_0.9fr] lg:p-12">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <img
                      src={LAUNCHER_ASSETS.emblem}
                      alt="HORIZON RP logo"
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 rounded-2xl border border-white/15 object-cover shadow-xl"
                    />
                    <div className="text-xs text-zinc-300 font-mono tabular-nums">
                      <div>SA-MP Mobile · GTA-{settings.branch}</div>
                      <div className="mt-0.5 text-zinc-400">{serverAddress}</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                      HORIZON RP
                    </h1>
                    <p className="max-w-xl text-base leading-relaxed text-zinc-200/90">
                      {isAr
                        ? 'بوابة الدخول الرسمية إلى عالم HORIZON RP على SA-MP Mobile. اتصل مباشرة بالسيرفر، اضبط إعدادات الأداء والصوت، واستعرض الحالة التقنية الحقيقية للمشروع.'
                        : 'The official launcher portal for HORIZON RP on SA-MP Mobile. Connect to the live endpoint, tune graphics and voice settings, and inspect the verified technical blueprint.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handlePlay}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-sky-500 px-7 py-3 text-sm font-bold text-zinc-950 transition-all hover:bg-sky-400 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>{isAr ? 'دخول اللعبة · PLAY' : 'Launch · PLAY'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavigate('settings')}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-black/35 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/12 whitespace-nowrap cursor-pointer"
                    >
                      {isAr ? 'الإعدادات' : 'Settings'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavigate('blueprint')}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-black/25 px-5 py-3 text-sm font-medium text-zinc-200 backdrop-blur-md transition-colors hover:bg-white/10 whitespace-nowrap cursor-pointer"
                    >
                      {isAr ? 'التقرير التقني' : 'Technical Report'}
                    </button>
                  </div>
                </div>

                {/* Live Server Card (Honest UDP Query) */}
                <div className="glass-panel-strong rounded-2xl p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-base font-semibold text-white">
                        {isAr ? 'حالة السيرفر الحقيقية' : 'Live Server Status'}
                      </h2>
                      <p className="mt-0.5 font-mono text-xs text-zinc-400 tabular-nums">
                        {serverAddress}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playUiTone('click', settings.soundEffects);
                        void queryServer();
                      }}
                      disabled={querying}
                      aria-label={isAr ? 'تحديث حالة السيرفر' : 'Refresh server status'}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.1] disabled:opacity-50 cursor-pointer"
                    >
                      {querying ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                      <span>{isAr ? 'تحديث' : 'Query'}</span>
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-4 text-xs">
                    <div>
                      <div className="text-zinc-500">{isAr ? 'الحالة' : 'Status'}</div>
                      <div className="mt-1 flex items-center gap-1.5 font-medium">
                        {querying ? (
                          <span className="text-zinc-300">{isAr ? 'جاري الفحص...' : 'Querying...'}</span>
                        ) : serverStatus?.reachable ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                            <span className="text-emerald-300">{isAr ? 'متصل' : 'Online'}</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                            <span className="text-amber-300">
                              {isAr ? 'لا يوجد رد UDP' : 'No UDP reply'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-zinc-500">{isAr ? 'اللاعبون' : 'Players'}</div>
                      <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-white">
                        {serverStatus?.reachable && serverStatus.players !== null
                          ? `${serverStatus.players} / ${serverStatus.maxPlayers ?? 0}`
                          : '—'}
                      </div>
                    </div>

                    <div>
                      <div className="text-zinc-500">{isAr ? 'زمن الاستجابة' : 'Latency'}</div>
                      <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-white">
                        {serverStatus?.reachable && serverStatus.pingMs !== null
                          ? `${serverStatus.pingMs} ms`
                          : '—'}
                      </div>
                    </div>

                    <div>
                      <div className="text-zinc-500">{isAr ? 'اسم الشخصية' : 'Player'}</div>
                      <div className="mt-1 truncate font-mono text-xs text-zinc-200">
                        {settings.nickname}
                      </div>
                    </div>
                  </div>

                  {serverStatus?.reachable && (serverStatus.hostname || serverStatus.gamemode || serverStatus.rules) && (
                    <div className="mt-4 space-y-2 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2.5 text-[11px] leading-relaxed text-emerald-100">
                      <div>
                        <span className="font-semibold text-white">
                          {serverStatus.hostname ?? serverAddress}
                        </span>
                        {serverStatus.gamemode && (
                          <>
                            <span className="mx-1.5 text-emerald-300/60">·</span>
                            <span className="font-mono text-emerald-200">{serverStatus.gamemode}</span>
                          </>
                        )}
                        {serverStatus.language && (
                          <>
                            <span className="mx-1.5 text-emerald-300/60">·</span>
                            <span className="font-mono text-emerald-200/80">{serverStatus.language}</span>
                          </>
                        )}
                      </div>
                      {serverStatus.rules && (
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-emerald-500/15 pt-2 font-mono text-[10px] text-emerald-200/90 tabular-nums">
                          {serverStatus.rules.version && <span>{serverStatus.rules.version}</span>}
                          {serverStatus.rules.mapname && (
                            <>
                              <span aria-hidden="true" className="text-emerald-400/50">·</span>
                              <span>{serverStatus.rules.mapname}</span>
                            </>
                          )}
                          {serverStatus.rules.allowed_clients && (
                            <>
                              <span aria-hidden="true" className="text-emerald-400/50">·</span>
                              <span>{serverStatus.rules.allowed_clients}</span>
                            </>
                          )}
                          {serverStatus.rules.worldtime && (
                            <>
                              <span aria-hidden="true" className="text-emerald-400/50">·</span>
                              <span>{serverStatus.rules.worldtime}</span>
                            </>
                          )}
                          {serverStatus.rules.lagcomp && (
                            <>
                              <span aria-hidden="true" className="text-emerald-400/50">·</span>
                              <span>lagcomp: {serverStatus.rules.lagcomp}</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {!serverStatus?.reachable && !querying && (
                    <p className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/[0.06] p-2.5 text-[11px] leading-relaxed text-amber-200/90">
                      {isAr
                        ? 'لم نُظهر أرقام لاعبين وهمية. قد يكون السيرفر متوقفاً أو قد تحجب بيئة الاستضافة حزم UDP الصادرة.'
                        : 'No mock player count is shown. The server may be offline or outbound UDP may be blocked in this sandbox.'}
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
                    <CopyButton
                      value={serverAddress}
                      label={isAr ? 'نسخ العنوان' : 'Copy IP'}
                      className="min-h-[36px]"
                    />
                    <a
                      href={`samp://${serverAddress}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300"
                    >
                      <span>samp://</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* Full-width 4-column summary strip */}
            <section className="grid divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-[#10141c] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              <div className="p-5">
                <div className="text-xs text-zinc-500">{isAr ? 'السيرفر المستهدف' : 'Target Endpoint'}</div>
                <div className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-white">
                  {HORIZON_SERVER.address}
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-zinc-500">{isAr ? 'الفرع المختار' : 'Selected Client'}</div>
                <div className="mt-1.5 font-mono text-sm font-semibold text-white">
                  GTA-{settings.branch}
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-zinc-500">{isAr ? 'الأداء المستهدف' : 'Target Frame Rate'}</div>
                <div className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-white">
                  {settings.fpsLimit} FPS
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-zinc-500">{isAr ? 'مسار الكاش' : 'Cache Path'}</div>
                <div className="mt-1.5 truncate font-mono text-xs font-medium text-sky-300">
                  {settings.cachePath}
                </div>
              </div>
            </section>

            {/* Featured News preview */}
            <section className="space-y-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    {isAr ? 'آخر التحديثات' : 'Latest Updates'}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    {isAr
                      ? 'تفاصيل التطوير، فروع SA-MP، والواقع التقني للخرائط.'
                      : 'Launcher updates, SA-MP branches, and honest map feasibility notes.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleNavigate('news')}
                  className="text-sm font-medium text-sky-400 transition-colors hover:text-sky-300 whitespace-nowrap cursor-pointer"
                >
                  {isAr ? 'عرض الكل' : 'View all'}
                </button>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {NEWS_ARTICLES.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => handleNavigate('news')}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#10141c] text-start transition-colors hover:border-white/20 cursor-pointer"
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-[#0a0d12]">
                      <img
                        src={LAUNCHER_ASSETS[article.imageKey]}
                        alt={article.title[settings.language]}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <div className="text-xs text-zinc-400">
                        {article.category[settings.language]} ·{' '}
                        <span className="font-mono tabular-nums">{article.date}</span>
                      </div>
                      <h3 className="mt-2 font-display text-base font-semibold leading-snug text-white group-hover:text-sky-300">
                        {article.title[settings.language]}
                      </h3>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeSection === 'news' && <NewsView language={settings.language} />}

        {activeSection === 'profile' && (
          <ProfileView
            language={settings.language}
            settings={settings}
            onUpdateSettings={updateSettings}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsView
            language={settings.language}
            settings={settings}
            onUpdateSettings={updateSettings}
            onResetSettings={resetSettings}
          />
        )}

        {activeSection === 'blueprint' && <BlueprintView language={settings.language} />}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-white/10 bg-[#07090d]">
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
              <span className="font-display font-semibold text-white">HORIZON RP</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setShowWelcome(true)}
                className="transition-colors hover:text-white cursor-pointer"
              >
                {isAr ? 'شاشة الترحيب' : 'Welcome screen'}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  updateSettings({ language: isAr ? 'en' : 'ar' });
                  playUiTone('switch', settings.soundEffects);
                }}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-white cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{isAr ? 'English' : 'العربية'}</span>
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs text-zinc-400">
              <a
                href="https://github.com/kuzia15/SAMP-Mobile/tree/GTA-2.10"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white"
              >
                <GitBranch className="h-3.5 w-3.5" />
                <span>GTA-2.10</span>
              </a>
              <a
                href={TELEGRAM_NEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white"
              >
                <Send className="h-3.5 w-3.5 text-sky-400" />
                <span>Telegram</span>
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-xs leading-relaxed text-zinc-400">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
            <p>{DISCLAIMER_TEXT}</p>
          </div>
        </div>
      </footer>

      <LaunchOverlay
        open={launchOpen}
        language={settings.language}
        settings={settings}
        status={serverStatus}
        onQueryServer={queryServer}
        onClose={() => setLaunchOpen(false)}
      />
    </div>
  );
}
