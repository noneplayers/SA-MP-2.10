import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Radio, ShieldCheck } from 'lucide-react';
import type { Language, VoiceMode } from '../types/launcher.ts';

interface MicTesterProps {
  language: Language;
  voiceEnabled: boolean;
  voiceMode: VoiceMode;
  pttKey: string;
}

export function MicTester({ language, voiceEnabled, voiceMode, pttKey }: MicTesterProps) {
  const isAr = language === 'ar';
  const [testing, setTesting] = useState(false);
  const [pttActive, setPttActive] = useState(false);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopMic = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setTesting(false);
    setPttActive(false);
    setLevel(0);
  };

  useEffect(() => {
    return () => {
      stopMic();
    };
  }, []);

  const startMic = async () => {
    setError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError(
        isAr
          ? 'المتصفح الحالي لا يدعم الوصول المباشر للميكروفون.'
          : 'This browser does not support direct microphone access.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setTesting(true);

      const loop = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) {
          sum += data[i];
        }
        const avg = sum / data.length;
        const normalized = Math.min(100, Math.round((avg / 110) * 100));
        setLevel(normalized);
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch {
      setError(
        isAr
          ? 'تم رفض صلاحية الميكروفون أو لا يوجد جهاز صوت متصل. لم يتم تفعيل المايك بدون موافقتك.'
          : 'Microphone permission was denied or no input device is available. The mic stays off without consent.',
      );
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-white/10 bg-[#0d1118]/90 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-white">
            {isAr ? 'اختبار صلاحية الميكروفون الحقيقي' : 'Live Microphone Permission Test'}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            {isAr
              ? 'يطلب إذن الميكروفون صراحةً ويعرض مستوى الصوت الفعلي محلياً دون إرسال أي بيانات للخارج.'
              : 'Explicitly requests microphone permission and measures local input level without transmitting audio.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>{isAr ? 'محلي فقط' : 'Local only'}</span>
        </div>
      </div>

      {/* Meter bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>{isAr ? 'مستوى الإدخال الصوتي' : 'Input Signal Level'}</span>
          <span className="font-mono tabular-nums text-zinc-200">
            {testing ? `${voiceMode === 'ptt' && !pttActive ? 0 : level}%` : '0%'}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-transform duration-75 origin-left"
            style={{
              width: '100%',
              transform: `scaleX(${testing ? (voiceMode === 'ptt' && !pttActive ? 0 : level / 100) : 0})`,
            }}
          />
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/[0.08] px-3 py-2 text-xs text-amber-200">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {!testing ? (
          <button
            type="button"
            disabled={!voiceEnabled}
            onClick={startMic}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <Mic className="h-3.5 w-3.5" />
            <span>{isAr ? 'بدء اختبار المايك' : 'Start Mic Test'}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={stopMic}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-white/[0.08] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.14] cursor-pointer"
            >
              <MicOff className="h-3.5 w-3.5" />
              <span>{isAr ? 'إيقاف المايك' : 'Stop Mic'}</span>
            </button>

            {voiceMode === 'ptt' && (
              <button
                type="button"
                onPointerDown={() => setPttActive(true)}
                onPointerUp={() => setPttActive(false)}
                onPointerLeave={() => setPttActive(false)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer select-none ${
                  pttActive
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : 'border-sky-400/35 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20'
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
                <span>
                  {isAr
                    ? `اضغط مطولاً للتحدث (${pttKey})`
                    : `Hold to Talk (${pttKey})`}
                </span>
              </button>
            )}
          </>
        )}
      </div>

      <p className="text-[11px] leading-relaxed text-zinc-500">
        {isAr
          ? 'تفعيل Proximity Voice الفعلي بين لاعبي السيرفر يتطلب إضافة SAMPVoice على خادم 46.224.77.130:8899 ومكتبة العميل الأصلية مع صلاحية android.permission.RECORD_AUDIO.'
          : 'Live player-to-player proximity voice requires the SAMPVoice plugin on 46.224.77.130:8899 plus the native Android client library with android.permission.RECORD_AUDIO.'}
      </p>
    </div>
  );
}
