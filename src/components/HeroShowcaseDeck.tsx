import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Layers } from 'lucide-react';

const DECK_ITEMS = [
  {
    id: 'aurelle',
    label: 'Aurelle Cafe',
    type: 'Hospitality · Live',
    image: '/images/work/aurelle-cafe-mobile.png',
    isPortrait: true,
    summary: 'Editorial cafe storefront with interactive menu, signature specials & table flow.',
    href: 'https://aurelle-cafe.vercel.app/',
    external: true,
  },
  {
    id: 'travelgo',
    label: 'TravelGo Platform',
    type: 'Travel & Booking',
    image: '/images/work/travelgo-homepage.webp',
    isPortrait: false,
    summary: 'Destination discovery, curated package catalogue, booking workflow & admin dashboard.',
    href: '/work/travelgo-travel-packages-platform',
    external: false,
  },
  {
    id: 'vayra',
    label: 'Vayra Fashion',
    type: 'E-Commerce · Live',
    image: '/images/work/vayra-fashion-mobile.png',
    isPortrait: true,
    summary: 'Apparel storefront with curated collections, product showcase & clean shopping UX.',
    href: 'https://vayrafashion.vercel.app/',
    external: true,
  },
] as const;

export function HeroShowcaseDeck() {
  const [activeId, setActiveId] = useState<(typeof DECK_ITEMS)[number]['id']>('aurelle');
  const active = DECK_ITEMS.find((d) => d.id === activeId) ?? DECK_ITEMS[0];

  return (
    <div className="hero-deck-card">
      <div className="hero-deck-top">
        <div className="hero-deck-label">
          <Layers size={15} />
          <span>Selected Builds</span>
        </div>
        <div className="hero-deck-pills" role="tablist" aria-label="Featured builds">
          {DECK_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === activeId}
              className={`hero-deck-pill ${item.id === activeId ? 'is-active' : ''}`}
              onClick={() => setActiveId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="hero-deck-body"
        >
          <div className="hero-deck-viewport">
            <img
              src={active.image}
              alt={`${active.label} preview`}
              className={active.isPortrait ? 'is-portrait' : 'is-landscape'}
            />
          </div>

          <div className="hero-deck-meta">
            <div>
              <span className="hero-deck-type">{active.type}</span>
              <h3 className="hero-deck-title">{active.label}</h3>
              <p className="hero-deck-desc">{active.summary}</p>
            </div>

            <div className="hero-deck-actions">
              {active.external ? (
                <a
                  href={active.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-lime"
                  style={{ padding: '9px 16px', fontSize: '0.84rem' }}
                >
                  Open Live Site <ExternalLink size={14} />
                </a>
              ) : (
                <Link
                  to={active.href}
                  className="btn btn-lime"
                  style={{ padding: '9px 16px', fontSize: '0.84rem' }}
                >
                  View Case Study <ArrowUpRight size={14} />
                </Link>
              )}
              <Link
                to={`/quote?plan=${encodeURIComponent(`Similar to ${active.label}`)}`}
                className="btn btn-ghost-dark"
                style={{ padding: '9px 16px', fontSize: '0.84rem' }}
              >
                Build Similar
              </Link>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
