import { useEffect, useRef, useState } from 'react';
import { usePublicData } from '../context/PublicDataContext';
import { Snowfall } from './Snowfall';

export function FestivalOverlay() {
  const { activeFestival } = usePublicData();
  const [isScrolling, setIsScrolling] = useState(false);
  const timerRef = useRef<number | null>(null);

  const effect = activeFestival?.effect_type || 'none';

  // Uttarayan rule: pause kites/manjha while scrolling, resume after 2 seconds of idle
  useEffect(() => {
    if (effect !== 'uttarayan') {
      setIsScrolling(false);
      return;
    }

    const onScroll = () => {
      setIsScrolling(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setIsScrolling(false);
      }, 2000);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [effect]);

  if (!activeFestival || effect === 'none') return null;

  if (effect === 'christmas') {
    return <Snowfall />;
  }

  if (effect === 'uttarayan') {
    return (
      <div
        className={`festival-layer festival-uttarayan ${isScrolling ? 'is-paused' : ''}`}
        aria-hidden="true"
      >
        {/* Crossing Manjha threads */}
        <svg className="uttarayan-manjha" viewBox="0 0 1200 800" preserveAspectRatio="none">
          <line x1="-50" y1="140" x2="1250" y2="520" className="manjha-line" />
          <line x1="1250" y1="90" x2="-50" y2="610" className="manjha-line manjha-alt" />
          <line x1="220" y1="-20" x2="960" y2="820" className="manjha-line manjha-thin" />
        </svg>

        {/* Lightweight flying kites */}
        <div className="kite-fly kite-1">🪁</div>
        <div className="kite-fly kite-2">🪁</div>
        <div className="kite-fly kite-3">🪁</div>
        <div className="kite-fly kite-4">🪁</div>
      </div>
    );
  }

  if (effect === 'republic' || effect === 'independence') {
    return (
      <div className="festival-layer festival-tricolor" aria-hidden="true">
        <div className="tricolor-ribbon-top" />
        <div className="tricolor-glow-left" />
        <div className="tricolor-glow-right" />
      </div>
    );
  }

  if (effect === 'holi') {
    return (
      <div className="festival-layer festival-holi" aria-hidden="true">
        <div className="holi-pichkari-left" title="Pichkari">💦</div>
        <div className="holi-pichkari-right" title="Pichkari">💦</div>
        <span className="holi-splash splash-1" />
        <span className="holi-splash splash-2" />
        <span className="holi-splash splash-3" />
        <span className="holi-splash splash-4" />
      </div>
    );
  }

  // Diwali, Navratri, Ganesh, Rakhi, Shivratri — lightweight warm festive ambient glow
  return (
    <div className="festival-layer festival-glow" aria-hidden="true">
      <span
        className="festive-orb orb-left"
        style={{ background: activeFestival.accent_primary || '#f59e0b' }}
      />
      <span
        className="festive-orb orb-right"
        style={{ background: activeFestival.accent_secondary || '#fbbf24' }}
      />
    </div>
  );
}
