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
      className="fixed inset-0 z-50 flex justify-end bg-black/75"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-drawer-title"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-xl overflow-y-auto border-l border-[#2a2a2a] bg-[#0e0e0e] text-[#e8e8e4]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2a2a2a] bg-[#141414] px-5 py-3">
          <div className="font-mono text-xs text-[#8c8c86]">
            [{project.index}] {project.year}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project notes"
            className="flex h-8 w-8 items-center justify-center border border-[#2a2a2a] bg-[#0e0e0e] text-[#e8e8e4] hover:bg-[#e8e8e4] hover:text-[#0e0e0e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-7 p-6">
          <div>
            <p className="font-mono text-xs text-[#e05a2b] mb-2">{project.category}</p>
            <h2 id="project-drawer-title" className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              {project.title}
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#b8b8b2]">
              {project.description}
            </p>
          </div>

          {project.demoUrl && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onLaunchDemo(project)}
                className="inline-flex items-center gap-2 bg-[#e8e8e4] px-4 py-2 font-mono text-xs font-medium text-[#0e0e0e] hover:bg-white"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {project.demoLabel ?? 'run demo'}
              </button>
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-[#2a2a2a] px-4 py-2 font-mono text-xs text-[#e8e8e4] hover:border-[#e8e8e4]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                open in tab
              </a>
            </div>
          )}

          <div className="grid grid-cols-3 border border-[#2a2a2a]">
            {project.metrics.map((m, i) => (
              <div
                key={m.label}
                className={`p-3 ${i > 0 ? 'border-l border-[#2a2a2a]' : ''}`}
              >
                <div className="font-mono text-sm font-medium text-white">{m.value}</div>
                <div className="font-mono text-[10px] uppercase text-[#8c8c86] mt-0.5">
                  {m.label}
                </div>
              </div>
            ))}
          </div>

          {project.runCommand && (
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#8c8c86] mb-2">
                run locally
              </h3>
              <div className="flex items-center justify-between gap-2 border border-[#2a2a2a] bg-[#141414] px-3 py-2.5">
                <code className="font-mono text-xs text-[#e8e8e4] truncate">
                  $ {project.runCommand}
                </code>
                <button
                  type="button"
                  onClick={copyCommand}
                  aria-label="Copy command"
                  className="shrink-0 text-[#8c8c86] hover:text-white"
                >
                  {copiedCmd ? <Check className="h-4 w-4 text-[#e05a2b]" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#8c8c86] mb-2">
              notes
            </h3>
            <ul className="space-y-2 border-t border-[#2a2a2a] pt-3">
              {project.highlights.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-[#d4d4cf]">
                  <span className="font-mono text-[#e05a2b]">-</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {project.screenshots && project.screenshots.length > 0 && (
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#8c8c86] mb-2">
                screenshots
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {project.screenshots.map((shot) => (
                  <a
                    key={shot.src}
                    href={shot.src}
                    target="_blank"
                    rel="noreferrer"
                    className="block border border-[#2a2a2a] bg-[#141414] hover:border-[#e8e8e4]"
                  >
                    <img
                      src={shot.src}
                      alt={shot.caption}
                      className={`h-28 w-full ${
                        shot.src.includes('core') ? 'bg-[#04101e] object-contain p-2' : 'object-cover'
                      }`}
                    />
                    <div className="border-t border-[#2a2a2a] px-2 py-1.5 font-mono text-[10px] text-[#b8b8b2] truncate">
                      {shot.caption}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#8c8c86] mb-2">
              stack
            </h3>
            <p className="font-mono text-xs leading-relaxed text-[#d4d4cf]">
              {project.stack.join(' · ')}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
