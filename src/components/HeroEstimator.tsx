import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Calculator, Check, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/whatsapp';

type BuildType = 'website' | 'webapp' | 'store';
type ScaleLevel = 'essential' | 'custom';

interface EstimateSpec {
  timeline: string;
  range: string;
  budgetParam: string;
  planParam: string;
  outcomes: string[];
}

const ESTIMATES: Record<BuildType, Record<ScaleLevel, EstimateSpec>> = {
  website: {
    essential: {
      timeline: '2 Weeks',
      range: '₹15,000 – ₹25,000',
      budgetParam: '₹15,000–₹25,000',
      planParam: 'Business Website',
      outcomes: [
        'Conversion-focused landing & service architecture',
        'WhatsApp + serverless email lead routing',
        'Mobile-first speed & Google-ready metadata',
      ],
    },
    custom: {
      timeline: '3–4 Weeks',
      range: '₹25,000 – ₹45,000',
      budgetParam: '₹25,000–₹50,000',
      planParam: 'Business Website',
      outcomes: [
        'Multi-page bespoke UI with interactive showcases',
        'Case study / catalogue filtering & custom forms',
        'JSON-LD schema, analytics & staging walkthrough',
      ],
    },
  },
  webapp: {
    essential: {
      timeline: '4–5 Weeks',
      range: '₹40,000 – ₹65,000',
      budgetParam: '₹50,000–₹1,00,000',
      planParam: 'Web Application',
      outcomes: [
        'Workflow mapping & requirement spec upfront',
        'Custom dashboard, filters & structured records',
        'Clean API integration & team handover',
      ],
    },
    custom: {
      timeline: '6–8 Weeks',
      range: '₹70,000 – ₹1,20,000+',
      budgetParam: 'Above ₹1,00,000',
      planParam: 'Web Application',
      outcomes: [
        'Multi-role portal, booking or inventory engine',
        'Reporting views & automated notifications',
        'Milestone-based staging & production rollout',
      ],
    },
  },
  store: {
    essential: {
      timeline: '3–4 Weeks',
      range: '₹30,000 – ₹50,000',
      budgetParam: '₹25,000–₹50,000',
      planParam: 'E-Commerce Website',
      outcomes: [
        'Clean storefront & categorized product catalogue',
        'Mobile-first cart & WhatsApp/checkout flow',
        'Order tracking & basic stock controls',
      ],
    },
    custom: {
      timeline: '5–7 Weeks',
      range: '₹55,000 – ₹95,000+',
      budgetParam: '₹50,000–₹1,00,000',
      planParam: 'E-Commerce Website',
      outcomes: [
        'Custom variant filtering, search & lookbook UX',
        'Payment gateway & shipping workflow integration',
        'Unified customer, order & inventory dashboard',
      ],
    },
  },
};

const BUILD_OPTIONS: { id: BuildType; label: string }[] = [
  { id: 'website', label: 'Website' },
  { id: 'webapp', label: 'Web App' },
  { id: 'store', label: 'Online Store' },
];

const SCALE_OPTIONS: { id: ScaleLevel; label: string }[] = [
  { id: 'essential', label: 'Focused Launch' },
  { id: 'custom', label: 'Full Custom' },
];

export function HeroEstimator() {
  const [buildType, setBuildType] = useState<BuildType>('website');
  const [scale, setScale] = useState<ScaleLevel>('essential');

  const spec = ESTIMATES[buildType][scale];
  const waText = `Hi ShristiCodex! I used your Project Estimator:\n• Type: ${spec.planParam}\n• Typical Range: ${spec.range}\n• Timeline: ${spec.timeline}\nCan we discuss the exact scope?`;

  return (
    <div className="estimator-card">
      <div className="estimator-head">
        <div className="estimator-title">
          <Calculator size={16} />
          <span>Quick Project Estimator</span>
        </div>
        <span className="estimator-pill">Instant Scope</span>
      </div>

      <div className="estimator-group">
        <span className="estimator-label">1. What are you building?</span>
        <div className="estimator-seg" role="tablist" aria-label="Build type">
          {BUILD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={buildType === opt.id}
              className={`estimator-seg-btn ${buildType === opt.id ? 'is-active' : ''}`}
              onClick={() => setBuildType(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="estimator-group">
        <span className="estimator-label">2. Complexity level</span>
        <div className="estimator-seg estimator-seg-2" role="tablist" aria-label="Scope complexity">
          {SCALE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={scale === opt.id}
              className={`estimator-seg-btn ${scale === opt.id ? 'is-active' : ''}`}
              onClick={() => setScale(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${buildType}-${scale}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="estimator-result"
        >
          <div className="estimator-metrics">
            <div className="estimator-metric-box">
              <span className="estimator-metric-k">Est. Timeline</span>
              <strong className="estimator-metric-v">{spec.timeline}</strong>
            </div>
            <div className="estimator-metric-box">
              <span className="estimator-metric-k">Typical Investment</span>
              <strong className="estimator-metric-v is-lime">{spec.range}</strong>
            </div>
          </div>

          <ul className="estimator-outcomes">
            {spec.outcomes.map((item) => (
              <li key={item}>
                <Check size={15} />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="estimator-actions">
            <Link
              to={`/quote?plan=${encodeURIComponent(spec.planParam)}&budget=${encodeURIComponent(spec.budgetParam)}`}
              className="btn btn-lime"
              style={{ flex: 1, padding: '11px 16px', fontSize: '0.86rem' }}
            >
              Lock This Scope <ArrowUpRight size={15} />
            </Link>
            <a
              href={buildWhatsAppUrl(waText)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost-dark"
              style={{ padding: '11px 16px', fontSize: '0.86rem' }}
              aria-label="Discuss this estimate on WhatsApp"
            >
              <MessageCircle size={15} /> WhatsApp
            </a>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
