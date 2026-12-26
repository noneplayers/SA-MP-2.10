import { ArrowUpRight, Cpu, FolderOpen, GitBranch, Layers, Wrench } from 'lucide-react';
import { CLIENT_VERSIONS, type ClientVersion } from '../data/repoData.ts';
import { CopyButton } from './CopyButton.tsx';

interface VersionComparisonProps {
  selectedVersion: ClientVersion['id'];
  onSelectVersion: (id: ClientVersion['id']) => void;
}

export function VersionComparison({
  selectedVersion,
  onSelectVersion,
}: VersionComparisonProps) {
  const active = CLIENT_VERSIONS.find((v) => v.id === selectedVersion) ?? CLIENT_VERSIONS[0];

  return (
    <section id="versions" className="scroll-mt-20">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-white">Choose a Version</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Source code is stored in version-specific branches on GitHub.
          </p>
        </div>

        <div
          className="inline-flex rounded-lg border border-white/10 bg-[#14171c] p-1"
          role="tablist"
          aria-label="SA-MP version selector"
        >
          {CLIENT_VERSIONS.map((version) => {
            const isSelected = version.id === selectedVersion;
            return (
              <button
                key={version.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectVersion(version.id)}
                className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {version.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {CLIENT_VERSIONS.map((version) => {
          const isSelected = version.id === selectedVersion;
          return (
            <div
              key={version.id}
              onClick={() => onSelectVersion(version.id)}
              className={`group relative flex flex-col justify-between rounded-xl border p-6 transition-all cursor-pointer ${
                isSelected
                  ? 'border-amber-500/50 bg-[#15181e]'
                  : 'border-white/10 bg-[#121419] hover:border-white/20'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{version.name}</h3>
                    <div className="mt-1 flex items-center gap-1.5 font-mono text-xs text-zinc-400">
                      <GitBranch className="h-3.5 w-3.5 text-amber-400" />
                      <span>{version.branch}</span>
                    </div>
                  </div>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                      isSelected
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                        : 'border-white/10 bg-white/[0.03] text-zinc-400'
                    }`}
                  >
                    {version.architecture}
                  </span>
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
                  {version.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                          isSelected ? 'bg-amber-400' : 'bg-zinc-600'
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                <a
                  href={version.branchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isSelected
                      ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                      : 'bg-white/[0.06] text-zinc-100 hover:bg-white/[0.12]'
                  }`}
                >
                  <span>Open {version.branch}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <span className="font-mono text-xs text-zinc-500">
                  {version.hookLibrary}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Branch Technical Summary */}
      <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#121419]">
        <div className="grid divide-y divide-white/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          <div className="p-4">
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Cpu className="h-3.5 w-3.5" />
              <span>Architecture</span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-white">{active.architecture}</p>
          </div>

          <div className="p-4">
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Wrench className="h-3.5 w-3.5" />
              <span>Hook Library</span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-white">{active.hookLibrary}</p>
          </div>

          <div className="p-4">
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Layers className="h-3.5 w-3.5" />
              <span>Memory Page Size</span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-white">{active.pageSize}</p>
          </div>

          <div className="flex items-center justify-between gap-2 p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <FolderOpen className="h-3.5 w-3.5" />
                <span>Cache Path</span>
              </div>
              <p className="mt-1.5 truncate font-mono text-xs text-amber-300">
                {active.cachePath}
              </p>
            </div>
            <CopyButton value={active.cachePath} label="Copy" />
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-[#121419]">
        <table className="w-full min-w-[520px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs font-medium uppercase tracking-wider text-zinc-500">
              <th className="px-5 py-3">Specification</th>
              <th className="px-5 py-3">SA-MP 2.10</th>
              <th className="px-5 py-3">SA-MP 2.11</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-zinc-300">
            <tr>
              <td className="px-5 py-3 text-zinc-400">Git Branch</td>
              <td className="px-5 py-3 font-mono text-xs text-white">GTA-2.10</td>
              <td className="px-5 py-3 font-mono text-xs text-white">GTA-2.11</td>
            </tr>
            <tr>
              <td className="px-5 py-3 text-zinc-400">CPU Architectures</td>
              <td className="px-5 py-3">ARM32 and ARM64</td>
              <td className="px-5 py-3">ARM64 only</td>
            </tr>
            <tr>
              <td className="px-5 py-3 text-zinc-400">Hooking Integration</td>
              <td className="px-5 py-3">ShadowHook</td>
              <td className="px-5 py-3">Gloss</td>
            </tr>
            <tr>
              <td className="px-5 py-3 text-zinc-400">16 KB Page Size</td>
              <td className="px-5 py-3 text-zinc-500">Not listed</td>
              <td className="px-5 py-3 text-emerald-400">Supported</td>
            </tr>
            <tr>
              <td className="px-5 py-3 text-zinc-400">Cache Directory</td>
              <td className="px-5 py-3 font-mono text-xs">/storage/emulated/0/GTA/</td>
              <td className="px-5 py-3 font-mono text-xs">/storage/emulated/0/GTA/</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
