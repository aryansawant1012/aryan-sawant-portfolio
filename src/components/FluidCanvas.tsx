import { useEffect, useRef } from 'react';

interface AmbientOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

/**
 * Calm ambient atmospheric backdrop — NO fluorescent cursor light or pointer trail.
 */
export function FluidCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Very subtle warm ambient depth orbs (no cursor glow)
    const ambient: AmbientOrb[] = [
      {
        x: w * 0.18,
        y: h * 0.24,
        vx: 0.18,
        vy: 0.12,
        radius: Math.max(w, h) * 0.36,
        color: 'rgba(245, 158, 11, 0.065)',
      },
      {
        x: w * 0.84,
        y: h * 0.7,
        vx: -0.16,
        vy: -0.11,
        radius: Math.max(w, h) * 0.34,
        color: 'rgba(180, 140, 90, 0.05)',
      },
      {
        x: w * 0.52,
        y: h * 0.42,
        vx: 0.11,
        vy: -0.14,
        radius: Math.max(w, h) * 0.3,
        color: 'rgba(148, 163, 184, 0.035)',
      },
    ];

    window.addEventListener('resize', resize);

    let isVisible = true;
    const onVisibility = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    let raf = 0;
    let time = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!isVisible) return;
      time += 0.004;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < ambient.length; i++) {
        const orb = ambient[i];
        orb.x += orb.vx + Math.sin(time + i * 2.1) * 0.22;
        orb.y += orb.vy + Math.cos(time * 0.8 + i * 1.7) * 0.22;

        if (orb.x < -orb.radius * 0.25 || orb.x > w + orb.radius * 0.25) orb.vx *= -1;
        if (orb.y < -orb.radius * 0.25 || orb.y > h + orb.radius * 0.25) orb.vy *= -1;

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(0.55, orb.color.replace(/0\.\d+\)/, '0.02)'));
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
