import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight, Moon, Sun } from 'lucide-react';
import { IndiaFlagWave, SantaCap, WhatsAppIcon } from './BrandIcons';
import { SITE } from '../data/site';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
import type { Language } from '../i18n/types';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

const LANG_OPTIONS: { id: Language; label: string }[] = [
  { id: 'en', label: 'EN' },
  { id: 'gu', label: 'ગુજ' },
  { id: 'hi', label: 'हिं' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme, lang, setLang, t } = useApp();
  const { activeFestival } = usePublicData();

  const navItems = [
    { label: t.nav.services, to: '/services' },
    { label: t.nav.work, to: '/work' },
    { label: t.nav.pricing, to: '/pricing' },
    { label: t.nav.about, to: '/about' },
    { label: t.nav.faq, to: '/faq' },
    { label: t.nav.contact, to: '/contact' },
  ];

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        {activeFestival && (
          <div className="festive-banner" aria-label="Festival Greeting">
            <span>{activeFestival.banner_text}</span>
          </div>
        )}
        <div className="header-cyber-line" aria-hidden="true" />
        <div className="container nav-inner">
          <div className="brand-cluster">
            <Link
              to="/"
              className="brand-link"
              aria-label={`${SITE.brandName} Home`}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <span className="brand-logo-wrap">
                <img
                  src={SITE.logo}
                  alt={SITE.brandName}
                  className="brand-logo"
                  width={38}
                  height={38}
                />
                {activeFestival?.effect_type === 'christmas' && <SantaCap size={26} />}
              </span>
              <div className="brand-text">
                <span className="brand-name">{SITE.brandName}</span>
                <span className="brand-tagline">{SITE.tagline}</span>
              </div>
            </Link>
            <span className="header-flag-wrap" title="Made in India">
              <IndiaFlagWave />
            </span>
          </div>

          <nav className="desktop-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="nav-active-indicator"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            <div className="lang-switcher" role="group" aria-label="Select language">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`lang-btn ${lang === opt.id ? 'is-active' : ''}`}
                  onClick={() => setLang(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <a
              href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-nav-wa"
              aria-label={t.nav.chatOnWhatsapp}
            >
              <WhatsAppIcon size={17} />
              <span className="hide-tablet">{t.nav.whatsapp}</span>
            </a>
            <Link to="/quote" className="btn btn-primary btn-nav-cta">
              {t.nav.startProject}
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="mobile-header-right">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {activeFestival?.effect_type === 'christmas' && (
          <svg
            className="navbar-snow-ledge"
            viewBox="0 0 1440 24"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0,24 L0,14 C70,4 150,18 240,10 C330,2 420,17 520,11 C620,4 710,18 820,10 C920,2 1020,17 1120,11 C1220,5 1320,17 1440,9 L1440,24 Z"
              fill="rgba(255,255,255,0.94)"
            />
          </svg>
        )}
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="mobile-sheet-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              className="mobile-drawer"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            >
              <div className="mobile-sheet-handle" aria-hidden="true" />

              <div className="mobile-lang-row">
                <span style={{ fontSize: '0.78rem', color: '#9e9e96', fontWeight: 600 }}>Language:</span>
                <div className="lang-switcher" role="group" aria-label="Mobile language selector">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`lang-btn ${lang === opt.id ? 'is-active' : ''}`}
                      onClick={() => setLang(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <nav className="mobile-nav-links" aria-label="Mobile navigation">
                <NavLink to="/" className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}>
                  {t.nav.home}
                </NavLink>
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <div className="mobile-drawer-ctas">
                <Link to="/quote" className="btn btn-primary" style={{ width: '100%' }}>
                  {t.nav.startProject}
                  <ArrowUpRight size={17} />
                </Link>
                <a
                  href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  style={{ width: '100%' }}
                >
                  <WhatsAppIcon size={17} />
                  {t.nav.chatOnWhatsapp}
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
