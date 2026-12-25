import { useEffect, useState } from 'react';
import { ExternalLink, RefreshCw, X } from 'lucide-react';
import type { Project } from '../data/portfolio';

interface DemoModalProps {
  project: Project | null;
  onClose: () => void;
}

export function DemoModal({ project, onClose }: DemoModalProps) {
  const [reloadKey, setReloadKey] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [project, reloadKey]);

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
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-2 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Demo of ${project.title}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-[#e5e5e0] bg-white shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e5e0] bg-[#fafaf8] px-4 py-3">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-zinc-950 truncate">{project.title}</h3>
            {project.demoNote && (
              <p className="text-xs text-zinc-500 truncate max-w-xl">{project.demoNote}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              title="Reload demo"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-500"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:border-zinc-500"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Open Tab</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close demo"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-900 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-zinc-950">
          {!loaded && (
            <div className="absolute inset-0 z-10 flex flex-col gap-4 p-6 bg-[#111113]">
              <div className="bone h-8 w-48 rounded-lg" />
              <div className="grid grid-cols-3 gap-4 flex-1">
                <div className="bone rounded-xl" />
                <div className="bone rounded-xl" />
                <div className="bone rounded-xl" />
              </div>
              <div className="bone h-12 w-full rounded-lg" />
            </div>
          )}
          <iframe
            key={`${project.id}-${reloadKey}`}
            src={project.demoUrl}
            title={`${project.title} demo`}
            onLoad={() => setLoaded(true)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            className="h-full w-full border-0"
            allow="fullscreen"
          />
        </div>
      </div>
    </div>
  );
}
