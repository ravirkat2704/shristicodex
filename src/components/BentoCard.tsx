import { useRef, type MouseEvent, type ReactNode } from 'react';

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  dark?: boolean;
}

export function BentoCard({ children, className = '', dark = false }: BentoCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`bento-card ${dark ? 'bento-card-dark' : 'bento-card-light'} ${className}`}
    >
      <div className="bento-spotlight" aria-hidden="true" />
      <div className="bento-inner">{children}</div>
    </div>
  );
}
