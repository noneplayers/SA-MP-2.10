import { ArrowUpRight, Heart, Wallet } from 'lucide-react';
import { CRYPTO_METHODS, YOOMONEY_URL } from '../data/repoData.ts';
import { CopyButton } from './CopyButton.tsx';

export function DonateSection() {
  return (
    <section id="support" className="scroll-mt-20">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-white">
          Support SAMP-Mobile
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          Donation methods published in <code className="text-zinc-300">DONATE.md</code>.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#121419] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">YooMoney</h3>
              <p className="mt-0.5 break-all font-mono text-xs text-zinc-400">
                {YOOMONEY_URL}
              </p>
            </div>
          </div>

          <a
            href={YOOMONEY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-amber-400"
          >
            <span>Open YooMoney</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#121419]">
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
            <Wallet className="h-4 w-4 text-zinc-400" />
            <h3 className="text-sm font-medium text-white">Cryptocurrency Addresses</h3>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {CRYPTO_METHODS.map((method) => (
              <div
                key={method.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{method.label}</span>
                    {method.network && (
                      <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-zinc-400">
                        {method.network}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 break-all font-mono text-xs text-zinc-400">
                    {method.address}
                  </p>
                </div>

                <CopyButton value={method.address} label="Copy address" className="shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
