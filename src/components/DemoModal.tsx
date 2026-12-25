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
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-2 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Live demo of ${project.title}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full max-h-[94vh] w-full max-w-7xl flex-col border border-[#2a2a2a] bg-[#0e0e0e]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2a2a2a] bg-[#141414] px-4 py-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 font-mono text-xs text-[#e8e8e4]">
              <span className="text-[#e05a2b]">●</span>
              <span className="font-medium truncate">{project.title}</span>
              <span className="hidden sm:inline text-[#8c8c86]">— live preview</span>
            </div>
            {project.demoNote && (
              <p className="font-mono text-[11px] text-[#8c8c86] truncate max-w-xl mt-0.5">
                {project.demoNote}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              title="Reload demo"
              className="flex h-8 w-8 items-center justify-center border border-[#2a2a2a] bg-[#0e0e0e] text-[#e8e8e4] hover:border-[#e8e8e4]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 border border-[#2a2a2a] bg-[#0e0e0e] px-3 font-mono text-xs text-[#e8e8e4] hover:border-[#e8e8e4]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">new tab</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live demo"
              className="flex h-8 w-8 items-center justify-center border border-[#2a2a2a] bg-[#0e0e0e] text-[#e8e8e4] hover:bg-[#e8e8e4] hover:text-[#0e0e0e]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-[#0a0a0a]">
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
