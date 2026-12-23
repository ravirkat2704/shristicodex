import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let flakes: Flake[] = [];

    function init() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 18 : 42;
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.4 + Math.random() * 2.4,
        vy: 0.45 + Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.35,
        alpha: 0.4 + Math.random() * 0.45,
      }));
    }

    function tick() {
      if (!ctx) return;
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const rgb = theme === 'dark' ? '255, 255, 255' : '15, 45, 92';

      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.fillStyle = `rgba(${rgb}, ${theme === 'dark' ? f.alpha : f.alpha * 0.35})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    }

    init();
    rafId = requestAnimationFrame(tick);
    window.addEventListener('resize', init);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', init);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />;
}
