import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Play, X } from 'lucide-react';
import type { Project } from '../data/portfolio';

interface ProjectDrawerProps {
  project: Project | null;
  onClose: () => void;
  onLaunchDemo: (project: Project) => void;
}

export function ProjectDrawer({ project, onClose, onLaunchDemo }: ProjectDrawerProps) {
  const [copiedCmd, setCopiedCmd] = useState(false);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const copyCommand = async () => {
    if (!project.runCommand) return;
    try {
      await navigator.clipboard.writeText(project.runCommand);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      setCopiedCmd(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-drawer-title"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-xl overflow-y-auto border-l border-[#e5e5e0] bg-white text-zinc-900 shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e5e5e0] bg-[#fafaf8] px-6 py-4">
          <div className="font-mono text-xs text-zinc-500">
            {project.category} · {project.year}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div>
            <h2 id="project-drawer-title" className="text-2xl font-bold tracking-tight text-zinc-950">
              {project.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
              {project.description}
            </p>
          </div>

          {project.demoUrl && (
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onLaunchDemo(project)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Open Demo
              </button>
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:border-zinc-500"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in New Tab
              </a>
            </div>
          )}

          {project.runCommand && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-2">
                Run locally
              </h3>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#e5e5e0] bg-[#fafaf8] px-3.5 py-2.5">
                <code className="font-mono text-xs text-zinc-800 truncate">
                  {project.runCommand}
                </code>
                <button
                  type="button"
                  onClick={copyCommand}
                  aria-label="Copy command"
                  className="shrink-0 text-zinc-500 hover:text-zinc-900"
                >
                  {copiedCmd ? <Check className="h-4 w-4 text-blue-600" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-2.5">
              Key features
            </h3>
            <ul className="space-y-2 text-sm text-zinc-700 list-disc pl-5">
              {project.highlights.map((item) => (
                <li key={item} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {project.screenshots && project.screenshots.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-2.5">
                Snapshots
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {project.screenshots.map((shot) => (
                  <a
                    key={shot.src}
                    href={shot.src}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-lg border border-[#e5e5e0] bg-zinc-50 hover:border-zinc-400"
                  >
                    <img
                      src={shot.src}
                      alt={shot.caption}
                      className={`h-28 w-full ${
                        shot.src.includes('core') ? 'bg-slate-950 object-contain p-2' : 'object-cover'
                      }`}
                    />
                    <div className="border-t border-[#e5e5e0] px-2.5 py-1.5 text-[11px] text-zinc-600 truncate">
                      {shot.caption}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-2">
              Tech stack
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-[#e5e5e0] bg-[#fafaf8] px-2.5 py-1 font-mono text-xs text-zinc-700"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
