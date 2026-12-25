import { useEffect, useRef } from 'react';

export function AnimatedAvatar() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const figureRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const figure = figureRef.current;
    if (!stage || !figure) return;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const state = { x: 0, y: 0, scale: 1, opacity: 1 };

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let raf = 0;
    const start = performance.now();

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const t = (now - start) * 0.001;
      const vh = Math.max(window.innerHeight, 1);
      const isNarrow = window.innerWidth < 768;
      const sp = window.scrollY / vh;

      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      let tx = 0;
      let ty = isNarrow ? 26 : 36;
      let tScale = isNarrow ? 0.72 : 1.04;
      let tOpacity = 1;

      if (sp < 0.78) {
        const k = Math.max(0, sp / 0.78);
        tx = isNarrow ? 0 : -window.innerWidth * 0.24 * k;
        ty = isNarrow ? 10 : 36 - 12 * k;
        tScale = (isNarrow ? 0.68 : 1.04) * (1 - 0.08 * k);
        tOpacity = 1;
      } else if (sp < 1.55) {
        const k = (sp - 0.78) / 0.77;
        tx = isNarrow ? 0 : -window.innerWidth * 0.24 + window.innerWidth * 0.56 * k;
        ty = 24 + 24 * k;
        tScale = (isNarrow ? 0.58 : 0.96) - 0.28 * k;
        tOpacity = 1 - 0.68 * k;
      } else {
        tx = isNarrow ? 0 : window.innerWidth * 0.34;
        ty = 48;
        tScale = 0.62;
        tOpacity = 0.18;
      }

      state.x += (tx - state.x) * 0.085;
      state.y += (ty - state.y) * 0.085;
      state.scale += (tScale - state.scale) * 0.085;
      state.opacity += (tOpacity - state.opacity) * 0.085;

      const floatY = Math.sin(t * 1.9) * 8;
      const rotY = pointer.x * 8;
      const rotX = -pointer.y * 5;

      stage.style.transform = `translate3d(calc(-50% + ${state.x.toFixed(1)}px), calc(-50% + ${(state.y + floatY).toFixed(1)}px), 0) scale(${state.scale.toFixed(3)})`;
      stage.style.opacity = state.opacity.toFixed(3);
      figure.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="hidden md:block fixed left-1/2 top-1/2 z-[2] pointer-events-none select-none will-change-transform"
      style={{ transform: 'translate3d(-50%, -50%, 0)' }}
    >
      {/* Pure floating avatar — NO card, NO rings, NO border */}
      <img
        ref={figureRef}
        src="/avatar.jpg?v=aryan3d"
        alt="Aryan Sawant 3D animated avatar"
        className="h-[390px] w-auto sm:h-[470px] lg:h-[540px] object-contain mix-blend-lighten will-change-transform"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 72% at 50% 45%, #000 54%, rgba(0,0,0,0.82) 70%, transparent 94%)',
          maskImage:
            'radial-gradient(ellipse 68% 72% at 50% 45%, #000 54%, rgba(0,0,0,0.82) 70%, transparent 94%)',
        }}
      />
    </div>
  );
}
