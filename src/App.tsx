import { useState } from 'react';
import {
  ArrowUpRight,
  GitBranch,
  Info,
  MessageCircle,
  Send,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import {
  CLIENT_VERSIONS,
  CONTACT_LINKS,
  DISCLAIMER_TEXT,
  PROJECT_TAGLINE,
  PROJECT_TITLE,
  REPO_NAME,
  TELEGRAM_NEWS_URL,
  UPSTREAM_REPO,
  type ClientVersion,
} from './data/repoData.ts';
import { CopyButton } from './components/CopyButton.tsx';
import { DonateSection } from './components/DonateSection.tsx';
import { SourceBrowser } from './components/SourceBrowser.tsx';
import { VersionComparison } from './components/VersionComparison.tsx';

export default function App() {
  const [selectedVersion, setSelectedVersion] = useState<ClientVersion['id']>('2.10');
  const activeVersion =
    CLIENT_VERSIONS.find((v) => v.id === selectedVersion) ?? CLIENT_VERSIONS[0];
  const cloneCommand = `git clone -b ${activeVersion.branch} https://github.com/${UPSTREAM_REPO}.git`;

  return (
    <div className="min-h-screen bg-[#0e1013] text-[#e6e8ec]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0e1013]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-amber-500/40 bg-amber-500/15 font-mono text-xs font-bold text-amber-400">
              SA
            </span>
            <span>{PROJECT_TITLE}</span>
          </a>

          <nav className="hidden items-center gap-6 text-sm text-zinc-400 sm:flex">
            <a href="#versions" className="transition-colors hover:text-white">
              Versions
            </a>
            <a href="#files" className="transition-colors hover:text-white">
              Files
            </a>
            <a href="#support" className="transition-colors hover:text-white">
              Donate
            </a>
            <a href="#community" className="transition-colors hover:text-white">
              Community
            </a>
          </nav>

          <a
            href={activeVersion.branchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.08]"
          >
            <GitBranch className="h-3.5 w-3.5 text-amber-400" />
            <span>{activeVersion.branch}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
          </a>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6 sm:py-16">
        {/* Hero */}
        <section className="space-y-6">
          <div className="space-y-3">
            <div className="font-mono text-xs text-zinc-400">{REPO_NAME}</div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {PROJECT_TITLE}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-zinc-400">
              {PROJECT_TAGLINE}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={activeVersion.branchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-amber-400"
            >
              <GitBranch className="h-4 w-4" />
              <span>Open {activeVersion.branch} branch</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <a
              href={TELEGRAM_NEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.08]"
            >
              <Send className="h-4 w-4 text-sky-400" />
              <span>Join Telegram</span>
              <ArrowUpRight className="h-4 w-4 text-zinc-400" />
            </a>
          </div>

          {/* Import Notice */}
          <div className="flex items-start gap-3.5 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-4 sm:p-5">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div className="min-w-0 flex-1 space-y-2 text-sm">
              <p className="font-medium text-amber-200">
                Documentation-only branch imported
              </p>
              <p className="leading-relaxed text-zinc-300">
                This repository import contains only the <code className="text-white">main</code>{' '}
                branch files (<code className="text-zinc-200">README.md</code>,{' '}
                <code className="text-zinc-200">DONATE.md</code>, and{' '}
                <code className="text-zinc-200">.github/</code> metadata). The native Android
                SA-MP client source code lives on the <code className="text-white">GTA-2.10</code>{' '}
                and <code className="text-white">GTA-2.11</code> branches and requires the Android
                NDK to compile outside a web container.
              </p>
              <div className="mt-2 flex flex-col justify-between gap-2 rounded-lg border border-white/10 bg-[#0e1013] px-3 py-2 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-zinc-300">
                  <Terminal className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                  <span className="truncate">{cloneCommand}</span>
                </div>
                <CopyButton value={cloneCommand} label="Copy command" className="shrink-0" />
              </div>
            </div>
          </div>
        </section>

        {/* Version Comparison */}
        <VersionComparison
          selectedVersion={selectedVersion}
          onSelectVersion={setSelectedVersion}
        />

        {/* Repository File Browser */}
        <SourceBrowser />

        {/* Donations */}
        <DonateSection />

        {/* Community */}
        <section id="community" className="scroll-mt-20">
          <div className="mb-6">
            <h2 className="text-xl font-semibold tracking-tight text-white">
              Community &amp; Contact
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Links from <code className="text-zinc-300">.github/ISSUE_TEMPLATE/config.yml</code>{' '}
              and <code className="text-zinc-300">README.md</code>.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {CONTACT_LINKS.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#121419] p-5 transition-colors hover:border-white/20 hover:bg-[#15181e]"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-500/25 bg-sky-500/10 text-sky-400">
                    <MessageCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors">
                      {link.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {link.about}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 font-mono text-xs text-zinc-500">
                  <span className="truncate">{link.url}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-400 group-hover:text-white" />
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Disclaimer Footer */}
        <footer className="border-t border-white/10 pt-8 pb-4">
          <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#121419] p-4 text-xs leading-relaxed text-zinc-400">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
            <p>{DISCLAIMER_TEXT}</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
