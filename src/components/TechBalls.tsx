import { useEffect, useRef, useState } from 'react';

type Category = 'All' | 'Frontend' | 'Backend & DB' | 'Languages' | 'AI & Systems';

interface SkillItem {
  label: string;
  short: string;
  category: Exclude<Category, 'All'>;
  accent: string;
  bg: string;
}

const SKILLS: SkillItem[] = [
  { label: 'React.js', short: 'Re', category: 'Frontend', accent: '#f59e0b', bg: '#162436' },
  { label: 'Angular', short: 'Ng', category: 'Frontend', accent: '#f43f5e', bg: '#2e1620' },
  { label: 'TypeScript', short: 'TS', category: 'Languages', accent: '#60a5fa', bg: '#172338' },
  { label: 'JavaScript', short: 'JS', category: 'Languages', accent: '#facc15', bg: '#2d2914' },
  { label: 'Three.js', short: '3D', category: 'Frontend', accent: '#f59e0b', bg: '#241b36' },
  { label: 'Tailwind', short: 'TW', category: 'Frontend', accent: '#22d3ee', bg: '#132830' },
  { label: 'Node.js', short: 'No', category: 'Backend & DB', accent: '#4ade80', bg: '#152b1f' },
  { label: 'Express.js', short: 'Ex', category: 'Backend & DB', accent: '#cbd5e1', bg: '#20242c' },
  { label: 'MongoDB', short: 'MG', category: 'Backend & DB', accent: '#22c55e', bg: '#12291c' },
  { label: 'MySQL', short: 'SQ', category: 'Backend & DB', accent: '#f59e0b', bg: '#142636' },
  { label: 'FastAPI', short: 'FA', category: 'Backend & DB', accent: '#2dd4bf', bg: '#122a28' },
  { label: 'Socket.io', short: 'IO', category: 'Backend & DB', accent: '#e2e8f0', bg: '#22242c' },
  { label: 'Python', short: 'Py', category: 'Languages', accent: '#60a5fa', bg: '#182538' },
  { label: 'Java', short: 'Jv', category: 'Languages', accent: '#fb923c', bg: '#2f1f14' },
  { label: 'C++', short: 'C+', category: 'Languages', accent: '#818cf8', bg: '#1c1f38' },
  { label: 'JWT & Auth', short: 'JW', category: 'AI & Systems', accent: '#f472b6', bg: '#2e1628' },
  { label: 'Git / GitHub', short: 'Gt', category: 'Backend & DB', accent: '#fb7185', bg: '#2e191c' },
  { label: 'Vosk / TTS', short: 'AI', category: 'AI & Systems', accent: '#a78bfa', bg: '#231938' },
];

const CATEGORIES: Category[] = ['All', 'Frontend', 'Backend & DB', 'Languages', 'AI & Systems'];

const GROUPS = [
  {
    title: 'Languages & Core CS',
    color: 'text-[#f59e0b]',
    items: ['Java', 'Python', 'C++', 'JavaScript', 'TypeScript', 'DSA', 'OOP', 'OS', 'DBMS', 'Networks'],
  },
  {
    title: 'Web & Full-Stack',
    color: 'text-amber-300',
    items: ['React.js', 'Angular', 'Node.js', 'Express.js', 'Tailwind CSS', 'Three.js', 'REST APIs', 'Socket.io'],
  },
  {
    title: 'Databases & Dev Tools',
    color: 'text-amber-200',
    items: ['MongoDB', 'MySQL', 'SQLite', 'FastAPI', 'Git', 'GitHub', 'MEAN Stack', 'MERN Stack'],
  },
  {
    title: 'AI & Desktop Systems',
    color: 'text-zinc-300',
    items: ['Vosk Speech', 'Chatterbox TTS', 'FastAPI AI', 'Ollama', 'JWT & bcrypt', 'AES-256-GCM'],
  },
];

interface Ball extends SkillItem {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export function TechBalls() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const activeCatRef = useRef<Category>('All');
  activeCatRef.current = activeCategory;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const baseR = width < 640 ? 32 : 42;
    const balls: Ball[] = SKILLS.map((s, i) => {
      const r = baseR + (i % 3) * 4;
      const angle = (i / SKILLS.length) * Math.PI * 2;
      const dist = Math.min(width, height) * 0.3 + (i % 2) * 28;
      return {
        ...s,
        x: width / 2 + Math.cos(angle) * dist,
        y: height / 2 + Math.sin(angle) * dist * 0.58,
        vx: (Math.random() - 0.5) * 1.4,
        vy: (Math.random() - 0.5) * 1.4,
        r,
      };
    });

    const pointer = {
      x: -9999,
      y: -9999,
      dragging: null as Ball | null,
      lastX: 0,
      lastY: 0,
    };

    const getPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onDown = (e: PointerEvent) => {
      const p = getPos(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.lastX = p.x;
      pointer.lastY = p.y;
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (Math.hypot(p.x - b.x, p.y - b.y) <= b.r) {
          pointer.dragging = b;
          canvas.setPointerCapture(e.pointerId);
          break;
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      const p = getPos(e);
      if (pointer.dragging) {
        const b = pointer.dragging;
        b.vx = (p.x - pointer.lastX) * 0.65;
        b.vy = (p.y - pointer.lastY) * 0.65;
        b.x = p.x;
        b.y = p.y;
      }
      pointer.lastX = p.x;
      pointer.lastY = p.y;
      pointer.x = p.x;
      pointer.y = p.y;
    };

    const onUp = () => {
      pointer.dragging = null;
    };

    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.dragging = null;
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', resize);

    let raf = 0;
    let visible = true;
    const obs = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.04 }
    );
    obs.observe(canvas);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;

      const cx = width / 2;
      const cy = height / 2;
      const cat = activeCatRef.current;

      for (const b of balls) {
        const highlighted = cat === 'All' || b.category === cat;
        if (b !== pointer.dragging) {
          const pull = highlighted ? 0.0007 : 0.00025;
          b.vx += (cx - b.x) * pull;
          b.vy += (cy - b.y) * (pull * 1.3);

          const pdx = b.x - pointer.x;
          const pdy = b.y - pointer.y;
          const pdist = Math.hypot(pdx, pdy);
          const repulse = b.r + 72;
          if (pdist > 0.01 && pdist < repulse && !pointer.dragging) {
            const f = ((repulse - pdist) / repulse) * 0.52;
            b.vx += (pdx / pdist) * f;
            b.vy += (pdy / pdist) * f;
          }

          b.vx *= 0.984;
          b.vy *= 0.984;
          b.x += b.vx;
          b.y += b.vy;
        }

        const pad = 8;
        if (b.x - b.r < pad) {
          b.x = pad + b.r;
          b.vx *= -0.78;
        } else if (b.x + b.r > width - pad) {
          b.x = width - pad - b.r;
          b.vx *= -0.78;
        }
        if (b.y - b.r < pad) {
          b.y = pad + b.r;
          b.vy *= -0.78;
        } else if (b.y + b.r > height - pad) {
          b.y = height - pad - b.r;
          b.vy *= -0.78;
        }
      }

      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i];
          const b = balls[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r + 5;
          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            if (a !== pointer.dragging) {
              a.x -= nx * overlap;
              a.y -= ny * overlap;
            }
            if (b !== pointer.dragging) {
              b.x += nx * overlap;
              b.y += ny * overlap;
            }
            const dvx = b.vx - a.vx;
            const dvy = b.vy - a.vy;
            const rel = dvx * nx + dvy * ny;
            if (rel < 0) {
              const imp = -rel * 0.72;
              if (a !== pointer.dragging) {
                a.vx -= imp * nx;
                a.vy -= imp * ny;
              }
              if (b !== pointer.dragging) {
                b.vx += imp * nx;
                b.vy += imp * ny;
              }
            }
          }
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Soft radial spotlight in center
      const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(width, height) * 0.45);
      glow.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
      glow.addColorStop(0.55, 'rgba(217, 119, 6, 0.06)');
      glow.addColorStop(1, 'rgba(11, 8, 12, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Subtle constellation lines between nearby highlighted spheres
      ctx.lineWidth = 1;
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        if (cat !== 'All' && a.category !== cat) continue;
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j];
          if (cat !== 'All' && b.category !== cat) continue;
          const d = Math.hypot(b.x - a.x, b.y - a.y);
          if (d < 150) {
            ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - d / 150) * 0.18})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw glossy dark-tech spheres
      for (const b of balls) {
        const active = cat === 'All' || b.category === cat;
        ctx.save();
        ctx.globalAlpha = active ? 1 : 0.22;

        ctx.shadowColor = active ? b.accent + '66' : 'transparent';
        ctx.shadowBlur = active ? 22 : 0;

        const grad = ctx.createRadialGradient(
          b.x - b.r * 0.32,
          b.y - b.r * 0.36,
          b.r * 0.08,
          b.x,
          b.y,
          b.r
        );
        grad.addColorStop(0, '#3a344c');
        grad.addColorStop(0.55, b.bg);
        grad.addColorStop(1, '#09070d');

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp neon edge ring
        ctx.shadowBlur = 0;
        ctx.lineWidth = active ? 1.8 : 1;
        ctx.strokeStyle = active ? b.accent + 'cc' : 'rgba(255,255,255,0.12)';
        ctx.stroke();

        // Top glossy highlight crescent
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.22, b.y - b.r * 0.28, b.r * 0.32, Math.PI * 1.1, Math.PI * 1.85);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Short bold tech monogram
        ctx.fillStyle = b.accent;
        ctx.font = `700 ${width < 640 ? 12 : 14}px "Space Grotesk", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.short, b.x, b.y - 6);

        // Full readable label
        ctx.fillStyle = '#f1f5f9';
        ctx.font = `500 ${width < 640 ? 8.5 : 9.5}px "Inter", sans-serif`;
        ctx.fillText(b.label, b.x, b.y + 11);

        ctx.restore();
      }
    };

    tick();

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Interactive Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {CATEGORIES.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-[0.12em] transition border ${
                active
                  ? 'border-[#f59e0b] bg-[#f59e0b] text-[#0c0c10] font-semibold shadow-[0_0_20px_rgba(245,158,11,0.35)]'
                  : 'border-white/15 bg-white/[0.04] text-zinc-200 hover:border-[#f59e0b]/60 hover:text-white'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Mobile-First Touch-Friendly Skill Grid (replaces cramped canvas on phones) */}
      <div className="grid grid-cols-2 gap-2.5 sm:hidden">
        {SKILLS.filter((s) => activeCategory === 'All' || s.category === activeCategory).map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-[#14141a]/90 p-3 backdrop-blur-md"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold"
              style={{
                backgroundColor: s.bg,
                color: s.accent,
                border: `1px solid ${s.accent}55`,
              }}
            >
              {s.short}
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">{s.label}</div>
              <div className="truncate font-mono text-[10px] text-zinc-400">{s.category}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Physics Constellation Canvas (Tablet & Desktop) */}
      <div className="hidden sm:block relative overflow-hidden rounded-3xl border border-white/12 bg-[#111116]/85 backdrop-blur-xl shadow-[0_24px_70px_-24px_rgba(0,0,0,0.8)]">
        <canvas
          ref={canvasRef}
          aria-label="Interactive physics tech stack spheres — hover, drag, and toss"
          className="h-[320px] w-full cursor-grab active:cursor-grabbing touch-none"
        />
        <span className="pointer-events-none absolute bottom-3 right-4 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
          Drag &amp; Toss · Filter Above
        </span>
      </div>

      {/* Structured Scannable Bento Skill Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {GROUPS.map((group) => (
          <div
            key={group.title}
            className="rounded-2xl border border-white/10 bg-[#14141a]/80 p-5 backdrop-blur-md transition hover:border-[#f59e0b]/40"
          >
            <h3 className={`font-mono text-[11px] uppercase tracking-[0.16em] ${group.color} mb-3`}>
              {group.title}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-100"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
