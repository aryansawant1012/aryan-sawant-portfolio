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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-2 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Aryan Sawant Curriculum Vitae"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full max-h-[94vh] w-full max-w-5xl flex-col border border-[#2a2a2a] bg-[#0e0e0e]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2a2a2a] bg-[#141414] px-4 py-2.5">
          <div className="font-mono text-xs text-[#e8e8e4]">
            resume.html <span className="text-[#8c8c86]">— Aryan Sawant CV</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/resume.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 bg-[#e8e8e4] px-3 font-mono text-xs font-medium text-[#0e0e0e] hover:bg-white"
            >
              <Printer className="h-3.5 w-3.5" />
              print / pdf
            </a>
            <a
              href="/resume.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 border border-[#2a2a2a] bg-[#0e0e0e] px-3 font-mono text-xs text-[#e8e8e4] hover:border-[#e8e8e4]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">open</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume"
              className="flex h-8 w-8 items-center justify-center border border-[#2a2a2a] bg-[#0e0e0e] text-[#e8e8e4] hover:bg-[#e8e8e4] hover:text-[#0e0e0e]"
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
