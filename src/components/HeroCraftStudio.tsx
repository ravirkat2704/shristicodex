import { useState } from 'react';
import { motion } from 'framer-motion';
import { Monitor, Smartphone, Tablet, Gauge, ShieldCheck, Zap } from 'lucide-react';

type DeviceMode = 'desktop' | 'tablet' | 'mobile';

const SCORES = [
  { label: 'Performance', value: 99 },
  { label: 'Accessibility', value: 100 },
  { label: 'Best Practices', value: 100 },
  { label: 'SEO', value: 100 },
] as const;

const DEVICE_FRAMES: Record<DeviceMode, { width: string; cols: number; label: string }> = {
  desktop: { width: '100%', cols: 3, label: '1440px Fluid Grid' },
  tablet: { width: '72%', cols: 2, label: '768px Breakpoint' },
  mobile: { width: '44%', cols: 1, label: '390px Touch-First' },
};

export function HeroCraftStudio() {
  const [device, setDevice] = useState<DeviceMode>('desktop');
  const frame = DEVICE_FRAMES[device];

  return (
    <div className="craft-card">
      <div className="craft-top">
        <div className="craft-title">
          <Gauge size={16} />
          <span>Engineering &amp; UI Standard</span>
        </div>

        <div className="craft-device-tabs" role="tablist" aria-label="Responsive layout preview">
          <button
            type="button"
            role="tab"
            aria-selected={device === 'desktop'}
            className={`craft-device-btn ${device === 'desktop' ? 'is-active' : ''}`}
            onClick={() => setDevice('desktop')}
            aria-label="Desktop layout"
          >
            <Monitor size={14} />
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={device === 'tablet'}
            className={`craft-device-btn ${device === 'tablet' ? 'is-active' : ''}`}
            onClick={() => setDevice('tablet')}
            aria-label="Tablet layout"
          >
            <Tablet size={14} />
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={device === 'mobile'}
            className={`craft-device-btn ${device === 'mobile' ? 'is-active' : ''}`}
            onClick={() => setDevice('mobile')}
            aria-label="Mobile layout"
          >
            <Smartphone size={14} />
          </button>
        </div>
      </div>

      {/* Interactive Responsive Wireframe Stage */}
      <div className="craft-stage">
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="craft-wireframe"
          style={{ width: frame.width }}
        >
          <div className="craft-wf-nav">
            <span className="craft-wf-dot" />
            <span className="craft-wf-bar" />
            <span className="craft-wf-pill" />
          </div>
          <div className="craft-wf-hero">
            <span className="craft-wf-line-lg" />
            <span className="craft-wf-line-sm" />
          </div>
          <div
            className="craft-wf-grid"
            style={{ gridTemplateColumns: `repeat(${frame.cols}, 1fr)` }}
          >
            <div className="craft-wf-tile" />
            <div className="craft-wf-tile" />
            <div className="craft-wf-tile" />
          </div>
        </motion.div>
        <span className="craft-stage-caption">{frame.label}</span>
      </div>

      {/* Lighthouse-style Technical Benchmarks */}
      <div className="craft-scores">
        {SCORES.map((item) => (
          <div key={item.label} className="craft-score-item">
            <div className="craft-score-ring">{item.value}</div>
            <span className="craft-score-label">{item.label}</span>
          </div>
        ))}
      </div>

      <div className="craft-footer">
        <span>
          <Zap size={14} /> Sub-second loads
        </span>
        <span>
          <ShieldCheck size={14} /> Hardened headers &amp; SSL
        </span>
      </div>
    </div>
  );
}
