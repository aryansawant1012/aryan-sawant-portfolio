import { useEffect } from 'react';
import { ExternalLink, Printer, X } from 'lucide-react';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Aryan Sawant Curriculum Vitae"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#111116] shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#18181f] px-5 py-3.5">
          <div>
            <h3 className="font-display text-sm sm:text-base font-bold text-white">
              Aryan Sawant — Curriculum Vitae
            </h3>
            <p className="font-mono text-[11px] text-zinc-300">
              View, print, or save directly as PDF
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/resume.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#f59e0b] px-4 py-2 text-xs font-semibold text-[#0c0c10] transition hover:bg-white"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </a>
            <a
              href="/resume.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 text-xs font-medium text-zinc-100 transition hover:border-[#f59e0b]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Open Tab</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-zinc-100 transition hover:bg-[#f59e0b] hover:text-[#0c0c10]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#f3f4f6]">
          <iframe
            src="/resume.html"
            title="Aryan Sawant Resume Preview"
            sandbox="allow-scripts allow-same-origin allow-modals allow-popups"
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
