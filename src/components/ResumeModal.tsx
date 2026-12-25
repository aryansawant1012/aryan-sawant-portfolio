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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-2 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Aryan Sawant Resume"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#e5e5e0] bg-white shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e5e0] bg-[#fafaf8] px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-950">Aryan Sawant — Resume</h3>
            <p className="text-xs text-zinc-500">View, print, or save as PDF</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/resume.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </a>
            <a
              href="/resume.html"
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
              aria-label="Close resume"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-900 hover:text-white"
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
