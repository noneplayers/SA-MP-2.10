import type { LauncherSettings, NewsArticle, TechnicalItem } from '../types/launcher.ts';

export const HORIZON_SERVER = {
  ip: '46.224.77.130',
  port: 8899,
  address: '46.224.77.130:8899',
  cachePath: '/storage/emulated/0/GTA/',
  sampUri: 'samp://46.224.77.130:8899',
} as const;

export const DEFAULT_SETTINGS: LauncherSettings = {
  nickname: 'Player_Horizon',
  serverIp: HORIZON_SERVER.ip,
  serverPort: HORIZON_SERVER.port,
  branch: '2.10',
  graphics: 'balanced',
  fpsLimit: 60,
  cachePath: HORIZON_SERVER.cachePath,
  voiceEnabled: true,
  voiceMode: 'ptt',
  pttKey: 'V',
  soundEffects: true,
  autoQuery: true,
  language: 'ar',
  characterArchetype: 'civilian',
};

export const CHARACTER_ARCHETYPES = [
  { id: 'civilian', ar: 'مواطن مدني', en: 'Civilian' },
  { id: 'police', ar: 'شرطة لوس سانتوس', en: 'LSPD Officer' },
  { id: 'swat', ar: 'وحدة التدخل SWAT', en: 'SWAT Tactical' },
  { id: 'ems', ar: 'مسعف وطوارئ', en: 'EMS Paramedic' },
  { id: 'mechanic', ar: 'مهندس صيانة', en: 'Mechanic' },
  { id: 'gang', ar: 'عالم الشارع', en: 'Street Crew' },
] as const;

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'horizon-launcher-identity',
    date: '2026-12-26',
    category: { ar: 'اللانشر', en: 'Launcher' },
    title: {
      ar: 'إطلاق واجهة HORIZON RP Launcher وربط السيرفر',
      en: 'HORIZON RP Launcher identity and endpoint wiring',
    },
    summary: {
      ar: 'تم بناء هوية HORIZON RP البصرية الكاملة مع فحص UDP حقيقي للعنوان 46.224.77.130:8899 وتصدير ملفات الإعداد.',
      en: 'Built the HORIZON RP visual shell with real UDP query support for 46.224.77.130:8899 and exportable Android configs.',
    },
    body: {
      ar: [
        'تعتمد هذه الواجهة على تصميم داكن زجاجي مستوحى من لانشرات FiveM مع دعم كامل للغة العربية (RTL) والإنجليزية (LTR).',
        'يرسل الخادم الخلفي طلب SA-MP UDP Query قياسي (\'i\') إلى 46.224.77.130:8899 ويعرض النتيجة الفعلية دون أي بيانات وهمية.',
        'يمكنك تصدير إعدادات الاتصال بصيغة JSON أو INI لإدراجها مباشرة في مشروع SA-MP Mobile الأصلي بعد جلب فرع GTA-2.10 أو GTA-2.11.',
      ],
      en: [
        'The interface follows a dark glassmorphism aesthetic inspired by FiveM launchers, with full Arabic (RTL) and English (LTR) support.',
        'The backend executes a real SA-MP UDP Query packet (\'i\') against 46.224.77.130:8899 and renders actual results with zero fabricated counts.',
        'You can export connection configs as JSON or INI ready to drop into the native SA-MP Mobile client once you clone GTA-2.10 or GTA-2.11.',
      ],
    },
    imageKey: 'nightHero',
  },
  {
    id: 'branch-choice-210-211',
    date: '2026-12-26',
    category: { ar: 'العميل', en: 'Client' },
    title: {
      ar: 'الفرق التقني بين فرعي SA-MP 2.10 و 2.11',
      en: 'Technical breakdown: SA-MP 2.10 vs 2.11 branches',
    },
    summary: {
      ar: 'مقارنة معمارية ARM32/ARM64 ومكتبات الربط ShadowHook و Gloss ودعم صفحات الذاكرة 16 KB.',
      en: 'Comparison of ARM32/ARM64 support, ShadowHook vs Gloss hooking libraries, and 16 KB page-size compatibility.',
    },
    body: {
      ar: [
        'يوفر فرع GTA-2.10 دعماً لمعالجات ARM32 و ARM64 مع تكامل مكتبة ShadowHook، وهو مناسب للهواتف الأقدم والحديثة معاً.',
        'يوفر فرع GTA-2.11 دعماً لمعالجات ARM64 فقط مع تكامل مكتبة Gloss ودعم صفحات الذاكرة 16 KB المطلوب لإصدارات Android الحديثة.',
        'كلا الفرعين يعتمدان مسار الكاش الموحد /storage/emulated/0/GTA/ حسب ملف README.md المستورد.',
      ],
      en: [
        'The GTA-2.10 branch supports both ARM32 and ARM64 architectures with ShadowHook integration, covering older and newer Android devices.',
        'The GTA-2.11 branch targets ARM64 only, integrating Gloss and adding 16 KB memory page-size support required by newer Android versions.',
        'Both branches share the cache directory /storage/emulated/0/GTA/ as documented in the imported README.md.',
      ],
    },
    imageKey: 'policeDistrict',
    branchRef: 'GTA-2.10 / GTA-2.11',
  },
  {
    id: 'gta-v-map-feasibility',
    date: '2026-12-26',
    category: { ar: 'الخرائط والأنظمة', en: 'Maps & Systems' },
    title: {
      ar: 'حقيقة نقل خريطة GTA V إلى محرك SA-MP Mobile',
      en: 'Technical reality of porting GTA V maps to SA-MP Mobile',
    },
    summary: {
      ar: 'تحليل قانوني وتقني لصيغ RAGE (.ydr/.ymap) مقارنة بمحرك RenderWare (DFF/TXD/COL) والبدائل القانونية المتاحة.',
      en: 'Legal and engineering analysis of RAGE (.ydr/.ymap) versus RenderWare (DFF/TXD/COL) and compliant alternatives.',
    },
    body: {
      ar: [
        'لا يمكن قانونياً إعادة توزيع ملفات خريطة Grand Theft Auto V الأصلية أو الأصول المحمية بحقوق Rockstar Games داخل مشروع عام.',
        'تقنياً، يعمل SA-MP Mobile فوق محرك RenderWare (GTA: San Andreas) ولا يدعم صيغ GTA V الأصلية أو عدد المضلعات والإضاءة الحديثة دون إعادة بناء كاملة بصيغ DFF و TXD و COL وتقسيم الخريطة ضمن حدود Streaming الذاكرة.',
        'البديل الاحترافي والقانوني هو استخدام إضافات ومجسمات مرخصة أو مصممة خصيصاً لـ HORIZON RP وتحميلها تدريجياً على الهواتف للحفاظ على استقرار FPS واستهلاك RAM.',
      ],
      en: [
        'Original Grand Theft Auto V map files and Rockstar Games proprietary assets cannot legally be redistributed inside a public client.',
        'Technically, SA-MP Mobile runs on RenderWare (GTA: San Andreas) and cannot natively read RAGE formats (.ydr/.ymap) without rebuilding geometry into DFF/TXD/COL assets within strict mobile streaming and memory limits.',
        'The compliant production approach is authoring original or properly licensed districts, landmarks, and HORIZON RP interiors optimized for mobile RAM and FPS.',
      ],
    },
    imageKey: 'garageShowroom',
  },
];

export const TECHNICAL_AUDIT: TechnicalItem[] = [
  {
    id: 'launcher-ui',
    title: {
      ar: 'واجهة HORIZON RP Launcher والشاشات التفاعلية',
      en: 'HORIZON RP Launcher UI & interactive screens',
    },
    status: 'ready',
    detail: {
      ar: 'منفّذة بالكامل: شاشة ترحيب سينمائية، PLAY مع شاشة تحميل وانتقال، الأخبار، الملف الشخصي، الإعدادات، فحص المايك الفعلي، وتصدير ملفات الاتصال.',
      en: 'Fully implemented: cinematic welcome transition, PLAY loading screen, News, Profile, Settings, live browser microphone test, and config export.',
    },
    actionHint: {
      ar: 'يعمل مباشرة على المنفذ 3000 ومتجاوب مع شاشات الهواتف والكمبيوتر.',
      en: 'Live on port 3000 with responsive mobile and desktop layouts.',
    },
  },
  {
    id: 'server-udp',
    title: {
      ar: 'ربط وفحص السيرفر 46.224.77.130:8899',
      en: 'Server binding & UDP query for 46.224.77.130:8899',
    },
    status: 'ready',
    detail: {
      ar: 'يوجد endpoint خلفي فعلي (/api/server-status) يرسل حزمة SA-MP UDP Query (\'i\') بدون أرقام وهمية ويعرض سبب عدم الاستجابة بوضوح إذا حجب الـ Sandbox حركة UDP.',
      en: 'Real backend endpoint (/api/server-status) sends a standard SA-MP UDP Query (\'i\') packet and reports timeouts or sandbox UDP restrictions honestly.',
    },
    actionHint: {
      ar: 'تحقق من الحالة الفعلية في الشاشة الرئيسية عبر زر التحديث.',
      en: 'Check live status from the Home screen refresh control.',
    },
  },
  {
    id: 'native-android',
    title: {
      ar: 'ملفات Android الأصلية (C++ / JNI / Java / Kotlin / Gradle / APK)',
      en: 'Native Android client sources (C++ / JNI / Java / Kotlin / Gradle / APK)',
    },
    status: 'requires_branch',
    detail: {
      ar: 'المستودع المستورد يحتوي على ملفات فرع main التوثيقية فقط (README.md, DONATE.md, .github/). لا توجد أي ملفات كود أصلي أو Android NDK/Gradle لبناء APK في هذه البيئة.',
      en: 'The imported repo only contains main-branch docs (README.md, DONATE.md, .github/). No C++/JNI/Gradle source tree or Android NDK exists in this environment.',
    },
    actionHint: {
      ar: 'اجلب فرع GTA-2.10 أو GTA-2.11 عبر git clone وأدرج ملفات الإعداد المصدّرة ثم ابنِ الـ APK عبر Android Studio / NDK.',
      en: 'Clone GTA-2.10 or GTA-2.11 locally, drop in the exported config files, and compile the APK using Android Studio / NDK.',
    },
  },
  {
    id: 'gta-v-map',
    title: {
      ar: 'خريطة Los Santos الأصلية الخاصة بـ GTA V',
      en: 'Original GTA V Los Santos map',
    },
    status: 'engine_limit',
    detail: {
      ar: 'ملفات GTA V الأصلية محمية بحقوق نشر ولا يمكن استخدامها قانونياً، ومحرك SA-MP Mobile (RenderWare) لا يقرأ صيغ RAGE (.ydr/.ymap) مباشرة.',
      en: 'Original GTA V assets are copyrighted and cannot be legally redistributed, and RenderWare cannot load RAGE (.ydr/.ymap) formats directly.',
    },
    actionHint: {
      ar: 'استخدم أصولاً أصلية أو مرخصة بصيغ DFF/TXD/COL مع حدود Streaming مناسبة للهواتف.',
      en: 'Author original or licensed DFF/TXD/COL map districts tuned for mobile streaming limits.',
    },
  },
  {
    id: 'samp-voice',
    title: {
      ar: 'نظام الصوت SAMPVoice و Proximity Voice',
      en: 'SAMPVoice & proximity voice chat',
    },
    status: 'requires_server',
    detail: {
      ar: 'فحص المايك الحقيقي ومقياس الصوت وتخزين تفضيلات Push-To-Talk مدمج في اللانشر، لكن الصوت الفعلي بين اللاعبين يتطلب Plugin على السيرفر + مكتبة عميل Android + صلاحية RECORD_AUDIO.',
      en: 'Real microphone permission testing, live audio meter, and PTT preferences are built in; real player-to-player voice requires server plugin, client native lib, and Android RECORD_AUDIO.',
    },
    actionHint: {
      ar: 'اختبر الميكروفون فعلياً من صفحة الإعدادات، وفعّل منفذ الصوت في السيرفر عند تركيب SAMPVoice.',
      en: 'Test your mic in Settings and enable the UDP voice port when deploying SAMPVoice on the server.',
    },
  },
  {
    id: 'rp-mysql',
    title: {
      ar: 'أنظمة RP وحفظ البيانات عبر MySQL',
      en: 'Roleplay systems & MySQL persistence',
    },
    status: 'requires_server',
    detail: {
      ar: 'الوظائف، الشرطة، الإسعاف، العصابات، المركبات، البيوت، الاقتصاد، المتاجر، الملابس، الإدارة وMySQL تُنفّذ على جانب السيرفر (Pawn / open.mp) ولا توجد ملفات السيرفر في هذا المستودع.',
      en: 'Jobs, LSPD, EMS, gangs, vehicles, houses, economy, shops, clothing, admin, and MySQL belong to the server gamemode (Pawn / open.mp), which is not included in this repo.',
    },
    actionHint: {
      ar: 'يمكن ربط قاعدة البيانات وواجهة API لاحقاً فور توفير كود السيرفر ونقطة اتصال آمنة.',
      en: 'Wire player profiles and live economy once the game server backend and API are available.',
    },
  },
];

export const RP_SYSTEM_MODULES = [
  { id: 'jobs', ar: 'الوظائف', en: 'Jobs' },
  { id: 'police', ar: 'الشرطة (LSPD)', en: 'Police (LSPD)' },
  { id: 'ems', ar: 'الإسعاف والمستشفى', en: 'EMS & Hospital' },
  { id: 'gangs', ar: 'العصابات', en: 'Gangs' },
  { id: 'vehicles', ar: 'السيارات والملكية', en: 'Vehicles & Ownership' },
  { id: 'houses', ar: 'البيوت والعقارات', en: 'Housing' },
  { id: 'economy', ar: 'الاقتصاد والأموال', en: 'Economy & Banking' },
  { id: 'shops', ar: 'المتاجر والمطاعم', en: 'Shops & Dining' },
  { id: 'clothing', ar: 'الملابس والتخصيص', en: 'Clothing & Skins' },
  { id: 'identity', ar: 'الأسماء والشخصيات', en: 'Names & Identities' },
  { id: 'admin', ar: 'الإدارة والرقابة', en: 'Admin System' },
  { id: 'mysql', ar: 'حفظ البيانات MySQL', en: 'MySQL Persistence' },
] as const;

export function buildSampSettingsIni(settings: LauncherSettings): string {
  return `[client]
name=${settings.nickname}
host=${settings.serverIp}
port=${settings.serverPort}
cache_path=${settings.cachePath}
branch=GTA-${settings.branch}

[graphics]
preset=${settings.graphics}
fps_limit=${settings.fpsLimit}

[voice]
enabled=${settings.voiceEnabled ? 1 : 0}
mode=${settings.voiceMode}
ptt_key=${settings.pttKey}

[identity]
project=HORIZON RP
character_archetype=${settings.characterArchetype}
`;
}

export function buildLauncherConfigJson(settings: LauncherSettings): string {
  return JSON.stringify(
    {
      brand: 'HORIZON RP',
      server: {
        ip: settings.serverIp,
        port: settings.serverPort,
        address: `${settings.serverIp}:${settings.serverPort}`,
        uri: `samp://${settings.serverIp}:${settings.serverPort}`,
      },
      client: {
        recommendedBranch: `GTA-${settings.branch}`,
        architecture: settings.branch === '2.11' ? 'arm64-v8a' : 'armeabi-v7a, arm64-v8a',
        hookLibrary: settings.branch === '2.11' ? 'Gloss' : 'ShadowHook',
        pageSize16Kb: settings.branch === '2.11',
        cachePath: settings.cachePath,
      },
      player: {
        nickname: settings.nickname,
        characterArchetype: settings.characterArchetype,
      },
      graphics: {
        preset: settings.graphics,
        fpsLimit: settings.fpsLimit,
      },
      voice: {
        enabled: settings.voiceEnabled,
        mode: settings.voiceMode,
        pttKey: settings.pttKey,
        requiredAndroidPermission: 'android.permission.RECORD_AUDIO',
      },
    },
    null,
    2,
  );
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
