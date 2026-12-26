import { useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { LAUNCHER_ASSETS } from '../data/assets.ts';
import { NEWS_ARTICLES } from '../data/horizonData.ts';
import type { Language, NewsArticle } from '../types/launcher.ts';

interface NewsViewProps {
  language: Language;
}

export function NewsView({ language }: NewsViewProps) {
  const isAr = language === 'ar';
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const ReadArrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-8 animate-fade-rise">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {isAr ? 'الأخبار والتحديثات' : 'News & Updates'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
          {isAr
            ? 'تقارير التطوير الفعلية حول لانشر HORIZON RP، وفروق فروع SA-MP Mobile، ومتطلبات الخرائط.'
            : 'Development updates covering HORIZON RP Launcher, SA-MP Mobile branch differences, and map architecture.'}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {NEWS_ARTICLES.map((article) => (
          <article
            key={article.id}
            onClick={() => setSelectedArticle(article)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#10141c] transition-all hover:border-white/20 cursor-pointer"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-[#0a0d12]">
              <img
                src={LAUNCHER_ASSETS[article.imageKey]}
                alt={article.title[language]}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10141c] via-transparent to-transparent" />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span>{article.category[language]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{article.date}</span>
                </div>

                <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-white transition-colors group-hover:text-sky-300">
                  {article.title[language]}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {article.summary[language]}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-1.5 text-xs font-medium text-sky-400">
                <span>{isAr ? 'قراءة التفاصيل' : 'Read update'}</span>
                <ReadArrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Article Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedArticle(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedArticle.title[language]}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/12 bg-[#0f131b] shadow-2xl"
          >
            <div className="relative aspect-video w-full overflow-hidden">
              <img
                src={LAUNCHER_ASSETS[selectedArticle.imageKey]}
                alt={selectedArticle.title[language]}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f131b] via-[#0f131b]/30 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="absolute end-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/55 text-zinc-100 backdrop-blur-sm hover:bg-white/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span>{selectedArticle.category[language]}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{selectedArticle.date}</span>
                {selectedArticle.branchRef && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{selectedArticle.branchRef}</span>
                  </>
                )}
              </div>

              <h3 className="font-display text-2xl font-bold text-white">
                {selectedArticle.title[language]}
              </h3>

              <div className="space-y-3 text-sm leading-7 text-zinc-300">
                {selectedArticle.body[language].map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
