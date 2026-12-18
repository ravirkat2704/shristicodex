import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors =
      theme === 'dark'
        ? ['#3b82f6', '#22d3ee', '#a3e635', '#71717a']
        : ['#2563eb', '#111114', '#71717a', '#0284c7'];

    const lineRgb = theme === 'dark' ? '59, 130, 246' : '17, 17, 20';
    const pointerRgb = theme === 'dark' ? '34, 211, 238' : '37, 99, 235';

    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    const pointer = { x: -9999, y: -9999, active: false };

    let particles: Particle[] = [];

    function initParticles() {
      const isMobile = width < 768;
      const count = isMobile ? 28 : 58;
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isMobile ? 0.35 : 0.48),
        vy: (Math.random() - 0.5) * (isMobile ? 0.35 : 0.48),
        radius: i % 7 === 0 ? 2.4 : 1.6,
        color: colors[i % colors.length],
      }));
    }

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    }

    function drawFrame() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const linkDist = width < 768 ? 110 : 145;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < 170) {
              p.x += (dx / dist) * 0.45;
              p.y += (dy / dist) * 0.45;
            }
          }
        }

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * (theme === 'dark' ? 0.25 : 0.14);
            ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        if (pointer.active) {
          const pdx = pointer.x - p.x;
          const pdy = pointer.y - p.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist < 170) {
            const alpha = (1 - pdist / 170) * 0.45;
            ctx.strokeStyle = `rgba(${pointerRgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      if (isVisible) {
        drawFrame();
        if (!prefersReducedMotion) {
          rafId = requestAnimationFrame(loop);
        }
      }
    }

    const onPointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !prefersReducedMotion) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(loop);
        }
      },
      { threshold: 0.05 }
    );

    resize();
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    canvas.parentElement?.addEventListener('mousemove', onPointerMove);
    canvas.parentElement?.addEventListener('mouseleave', onPointerLeave);

    if (prefersReducedMotion) {
      drawFrame();
    } else {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      canvas.parentElement?.removeEventListener('mousemove', onPointerMove);
      canvas.parentElement?.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
