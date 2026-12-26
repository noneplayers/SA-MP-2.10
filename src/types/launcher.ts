export type Language = 'ar' | 'en';

export type LauncherSection = 'home' | 'news' | 'profile' | 'settings' | 'blueprint';

export type BranchId = '2.10' | '2.11';

export type GraphicsPreset = 'balanced' | 'high' | 'performance';

export type VoiceMode = 'ptt' | 'open';

export interface LauncherSettings {
  nickname: string;
  serverIp: string;
  serverPort: number;
  branch: BranchId;
  graphics: GraphicsPreset;
  fpsLimit: 30 | 60 | 90;
  cachePath: string;
  voiceEnabled: boolean;
  voiceMode: VoiceMode;
  pttKey: string;
  soundEffects: boolean;
  autoQuery: boolean;
  language: Language;
  characterArchetype: string;
}

export interface ServerQueryStatus {
  reachable: boolean;
  host: string;
  port: number;
  checkedAt: string;
  pingMs: number | null;
  passwordProtected: boolean | null;
  players: number | null;
  maxPlayers: number | null;
  hostname: string | null;
  gamemode: string | null;
  language: string | null;
  rules: Record<string, string> | null;
  reason: 'online' | 'timeout' | 'network_error' | 'invalid_response';
  message: string;
}

export interface NewsArticle {
  id: string;
  date: string;
  category: { ar: string; en: string };
  title: { ar: string; en: string };
  summary: { ar: string; en: string };
  body: { ar: string[]; en: string[] };
  imageKey: 'nightHero' | 'policeDistrict' | 'garageShowroom' | 'sunsetWelcome';
  branchRef?: string;
}

export interface TechnicalItem {
  id: string;
  title: { ar: string; en: string };
  status: 'ready' | 'requires_branch' | 'requires_server' | 'engine_limit';
  detail: { ar: string; en: string };
  actionHint: { ar: string; en: string };
}
