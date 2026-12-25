import { useEffect, useState } from 'react';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onComplete();
      return;
    }

    const start = performance.now();
    const duration = 1350;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Ease-out cubic curve so it feels snappy & alive
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setLeaving(true);
        window.setTimeout(onComplete, 550);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  const subtitle =
    progress < 38
      ? 'Full-Stack Developer'
      : progress < 76
      ? 'AI & Security Researcher'
      : 'Portfolio 2026';

  return (
    <div
      onClick={() => {
        setLeaving(true);
        window.setTimeout(onComplete, 300);
      }}
      aria-hidden={leaving}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#090e1a] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        leaving ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.22)_0%,rgba(52,211,153,0.1)_45%,transparent_72%)] blur-3xl" />

      <div className="relative flex flex-col items-center">
        <div className="font-display text-6xl sm:text-7xl font-bold tracking-[0.12em] text-white">
          AS<span className="text-sky-400">.</span>
        </div>

        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.28em] text-emerald-400 h-4">
          {subtitle}
        </p>

        {/* Progress hairline bar */}
        <div className="mt-8 h-[2px] w-48 sm:w-56 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-4 font-mono text-xs tracking-[0.22em] text-neutral-400 tabular-nums">
          {String(progress).padStart(2, '0')}%
        </div>
      </div>
    </div>
  );
}
