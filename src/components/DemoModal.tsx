import { useEffect, useState } from 'react';
import { ExternalLink, RefreshCw, X } from 'lucide-react';
import type { Project } from '../data/portfolio';

interface DemoModalProps {
  project: Project | null;
  onClose: () => void;
}

export function DemoModal({ project, onClose }: DemoModalProps) {
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project || !project.demoUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Live demo of ${project.title}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full max-h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-zinc-800/80 bg-[#080d18] shadow-2xl"
      >
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-zinc-900/90 px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm sm:text-base font-bold text-white truncate">
                  {project.title}
                </h3>
                <span className="hidden sm:inline rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-amber-300">
                  Live Demo
                </span>
              </div>
              {project.demoNote && (
                <p className="text-[11px] text-zinc-400 truncate max-w-xl">
                  {project.demoNote}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              title="Reload demo"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 bg-zinc-800 text-zinc-200 transition hover:border-amber-400 hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-100 transition hover:border-amber-400 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Open Full Tab</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live demo"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 bg-zinc-800 text-zinc-200 transition hover:bg-amber-400 hover:text-slate-950 hover:border-amber-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Embedded working project */}
        <div className="relative flex-1 bg-[#050914]">
          <iframe
            key={`${project.id}-${reloadKey}`}
            src={project.demoUrl}
            title={`${project.title} interactive demo`}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            className="h-full w-full border-0"
            allow="fullscreen"
          />
        </div>
      </div>
    </div>
  );
}
