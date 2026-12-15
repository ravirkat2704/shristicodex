import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Cpu, Globe, ShoppingBag, ArrowUpRight, MessageCircle, Terminal } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const BLUEPRINTS = [
  {
    id: 'website',
    label: 'Business Website',
    icon: Globe,
    badge: '2–3 Weeks',
    headline: 'High-converting presence built for credibility',
    stack: ['React + Vite', 'Technical SEO', 'WhatsApp Funnel', 'Core Web Vitals'],
    modules: [
      'Conversion-focused hero & service architecture',
      'Mobile-first layout & sticky action bar',
      'Lead form + instant WhatsApp routing',
    ],
    quoteParam: 'Business Website',
    waMessage: 'Hi ShristiCodex, I explored your Business Website blueprint and want to start a project.',
  },
  {
    id: 'webapp',
    label: 'Web Application',
    icon: Cpu,
    badge: 'Scope First',
    headline: 'Custom workflows, portals & operations dashboards',
    stack: ['TypeScript', 'Role Dashboards', 'API Architecture', 'Clean Handover'],
    modules: [
      'Requirement & workflow mapping before coding',
      'Custom catalogue, booking, or inventory modules',
      'Staging preview & team walkthrough',
    ],
    quoteParam: 'Web Application',
    waMessage: 'Hi ShristiCodex, I explored your Web Application blueprint and would like to discuss a custom system.',
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce',
    icon: ShoppingBag,
    badge: '3–6 Weeks',
    headline: 'Bespoke storefront with effortless checkout flow',
    stack: ['Storefront UI', 'Smart Filters', 'Cart & Checkout', 'Order Management'],
    modules: [
      'Fast product catalogue with size/variant clarity',
      'Mobile-optimized bag & checkout experience',
      'Order, customer & inventory management view',
    ],
    quoteParam: 'E-Commerce Website',
    waMessage: 'Hi ShristiCodex, I explored your E-Commerce blueprint and want to build an online store.',
  },
] as const;

export function HeroBlueprint() {
  const [activeId, setActiveId] = useState<(typeof BLUEPRINTS)[number]['id']>('website');
  const active = BLUEPRINTS.find((b) => b.id === activeId) ?? BLUEPRINTS[0];

  return (
    <div className="blueprint-card">
      <div className="blueprint-header">
        <div className="blueprint-title-row">
          <Terminal size={15} className="blueprint-terminal-icon" />
          <span>Solution Blueprint</span>
        </div>
        <span className="blueprint-status">
          <span className="live-dot" /> Scope Ready
        </span>
      </div>

      <div className="blueprint-tabs" role="tablist" aria-label="Solution blueprints">
        {BLUEPRINTS.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`blueprint-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => setActiveId(item.id)}
            >
              <Icon size={15} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="blueprint-body"
        >
          <div className="blueprint-meta-row">
            <span className="blueprint-badge">{active.badge}</span>
            <span className="blueprint-headline">{active.headline}</span>
          </div>

          <div className="blueprint-stack">
            {active.stack.map((tech) => (
              <span key={tech} className="tech-chip">
                {tech}
              </span>
            ))}
          </div>

          <ul className="blueprint-modules">
            {active.modules.map((mod) => (
              <li key={mod}>
                <Check size={15} />
                <span>{mod}</span>
              </li>
            ))}
          </ul>

          <div className="blueprint-footer">
            <Link to={`/quote?plan=${encodeURIComponent(active.quoteParam)}`} className="blueprint-link">
              Scope this build <ArrowUpRight size={15} />
            </Link>
            <a
              href={buildWhatsAppUrl(active.waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="blueprint-wa-link"
            >
              <MessageCircle size={15} /> Ask on WhatsApp
            </a>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
