import { useState } from 'react';
import { FileCode2, FileText } from 'lucide-react';
import { IMPORTED_FILES } from '../data/repoData.ts';
import { CopyButton } from './CopyButton.tsx';

export function SourceBrowser() {
  const [activePath, setActivePath] = useState(IMPORTED_FILES[0].path);
  const currentFile =
    IMPORTED_FILES.find((file) => file.path === activePath) ?? IMPORTED_FILES[0];

  return (
    <section id="files" className="scroll-mt-20">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-white">
          Imported Repository Files
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          Contents of the files present on the imported <code className="text-zinc-300">main</code> branch.
        </p>
      </div>

      <div className="grid overflow-hidden rounded-xl border border-white/10 bg-[#121419] lg:grid-cols-[260px_1fr]">
        <aside className="border-b border-white/10 bg-[#101216] p-3 lg:border-b-0 lg:border-r">
          <div className="px-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Files ({IMPORTED_FILES.length})
          </div>
          <nav className="flex flex-col gap-1" aria-label="Imported files">
            {IMPORTED_FILES.map((file) => {
              const isActive = file.path === currentFile.path;
              const Icon = file.language === 'yaml' ? FileCode2 : FileText;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setActivePath(file.path)}
                  className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left font-mono text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white/[0.08] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? 'text-amber-400' : 'text-zinc-500'
                    }`}
                  />
                  <span className="truncate">{file.path}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#14171c] px-4 py-3">
            <div className="min-w-0">
              <div className="font-mono text-xs font-medium text-white">
                {currentFile.path}
              </div>
              <div className="mt-0.5 text-xs text-zinc-500">
                {currentFile.description}
              </div>
            </div>
            <CopyButton value={currentFile.content} label="Copy file" />
          </div>

          <pre className="max-h-[420px] overflow-auto p-4 font-mono text-xs leading-6 text-zinc-300">
            <code>{currentFile.content}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
