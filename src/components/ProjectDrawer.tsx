import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Github,
  Play,
  Terminal,
  X,
} from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/65 backdrop-blur-sm transition-opacity"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-drawer-title"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="custom-scroll glass-panel relative h-full w-full max-w-xl overflow-y-auto p-7 sm:p-10 text-zinc-100 border-l border-zinc-800/60"
      >
        <div className="flex items-center justify-between mb-7">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">
              Project {project.index}
            </span>
            <span className="h-1 w-1 rounded-full bg-slate-600" />
            <span className="font-mono text-xs text-zinc-400">{project.year}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-800/80 text-zinc-200 transition hover:bg-amber-400 hover:text-slate-950 hover:border-amber-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className={`mb-6 rounded-3xl bg-gradient-to-br ${project.gradient} p-7 border border-white/10`}
        >
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-amber-300 mb-3">
            {project.category}
          </p>
          <h2
            id="project-drawer-title"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            {project.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-200">
            {project.summary}
          </p>
        </div>

        {/* Primary Live Demo Actions */}
        {project.demoUrl && (
          <div className="mb-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onLaunchDemo(project)}
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300"
            >
              <Play className="h-4 w-4 fill-current" />
              {project.demoLabel ?? 'Launch Live Demo'}
            </button>
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/80 px-5 py-3 text-sm font-medium text-white transition hover:border-amber-400"
            >
              <ExternalLink className="h-4 w-4" />
              Open in New Tab
            </a>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 mb-7">
          {project.metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-2xl border border-zinc-800/70 bg-zinc-900/70 p-4"
            >
              <div className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
                {metric.value}
              </div>
              <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-400">
                {metric.label}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6 text-[15px] leading-relaxed text-zinc-300">
          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-amber-400 mb-2">
              Overview
            </h3>
            <p>{project.description}</p>
          </div>

          {project.runCommand && (
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-amber-400 mb-2">
                Run Full Project Locally
              </h3>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-slate-950/90 px-4 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Terminal className="h-4 w-4 shrink-0 text-amber-400" />
                  <code className="font-mono text-xs text-zinc-200 truncate">
                    {project.runCommand}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={copyCommand}
                  aria-label="Copy run command"
                  className="shrink-0 text-zinc-400 hover:text-amber-300 transition"
                >
                  {copiedCmd ? (
                    <Check className="h-4 w-4 text-amber-300" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-amber-400 mb-3">
              Key Highlights
            </h3>
            <ul className="space-y-2.5">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-zinc-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400 mt-1" />
                  <span className="text-sm sm:text-[15px] leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {project.screenshots && project.screenshots.length > 0 && (
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-amber-400 mb-3">
                Interface Previews
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {project.screenshots.map((shot) => (
                  <a
                    key={shot.src}
                    href={shot.src}
                    target="_blank"
                    rel="noreferrer"
                    className="group overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900"
                  >
                    <img
                      src={shot.src}
                      alt={shot.caption}
                      className={`h-28 w-full transition-transform duration-300 group-hover:scale-105 ${
                        shot.src.includes('core')
                          ? 'bg-[#04101e] object-contain p-2'
                          : 'object-cover'
                      }`}
                    />
                    <div className="px-2.5 py-1.5 font-mono text-[10px] text-zinc-300 truncate">
                      {shot.caption}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-amber-400 mb-3">
              Technologies &amp; Focus
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-zinc-800 bg-zinc-900/80 px-3.5 py-1.5 font-mono text-xs text-zinc-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        {(project.liveUrl || project.repoUrl) && (
          <div className="mt-10 pt-6 border-t border-slate-800 flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                View Live Preview
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:border-amber-400"
              >
                <Github className="h-4 w-4" />
                Source Code
              </a>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
