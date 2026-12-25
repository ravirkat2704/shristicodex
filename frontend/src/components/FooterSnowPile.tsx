import { useEffect, useRef, useState } from 'react';

interface PileFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export function FooterSnowPile() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [wiping, setWiping] = useState(false);
  const wipeTriggerRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    const height = 64;
    const step = 4;
    let cols = 0;
    let pile: Float32Array = new Float32Array(0);
    let flakes: PileFlake[] = [];
    let rafId = 0;
    let isVisible = false;
    let lastWipe = wipeTriggerRef.current;

    function resetPile() {
      cols = Math.max(1, Math.ceil(width / step));
      pile = new Float32Array(cols);
      flakes = Array.from({ length: width < 768 ? 16 : 32 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.4,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.7 + Math.random() * 0.9,
        r: 1.5 + Math.random() * 1.6,
      }));
    }

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width || window.innerWidth;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      resetPile();
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      if (wipeTriggerRef.current !== lastWipe) {
        lastWipe = wipeTriggerRef.current;
        resetPile();
      }

      if (!prefersReduced && isVisible && !document.hidden) {
        for (const f of flakes) {
          f.x += f.vx;
          f.y += f.vy;
          if (f.x < 0) f.x = width;
          if (f.x > width) f.x = 0;

          const col = Math.min(cols - 1, Math.max(0, Math.floor(f.x / step)));
          const groundY = height - pile[col];

          if (f.y >= groundY - f.r) {
            if (pile[col] < 34) {
              pile[col] += 1.4;
              if (col > 0) pile[col - 1] = Math.max(pile[col - 1], pile[col] * 0.85);
              if (col < cols - 1) pile[col + 1] = Math.max(pile[col + 1], pile[col] * 0.85);
            }
            f.y = -4;
            f.x = Math.random() * width;
          }

          ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw smooth accumulated snow wall
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let i = 0; i < cols; i++) {
        const x = i * step;
        const y = height - pile[i];
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      rafId = requestAnimationFrame(draw);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.05 }
    );

    resize();
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  function handleWipe() {
    setWiping(true);
    wipeTriggerRef.current += 1;
    window.setTimeout(() => setWiping(false), 550);
  }

  return (
    <div className={`footer-snow-pile-wrap ${wiping ? 'is-wiping' : ''}`}>
      <canvas ref={canvasRef} className="footer-snow-pile-canvas" aria-hidden="true" />
      <button
        type="button"
        className="footer-snow-wipe-btn"
        onClick={handleWipe}
        title="Wipe accumulated snow"
        aria-label="Wipe accumulated snow"
      >
        ❄️ Clear Snow
      </button>
    </div>
  );
}
