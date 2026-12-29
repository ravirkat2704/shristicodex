import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Clock, ArrowUpRight, Eye, ShieldCheck } from 'lucide-react';
import { GmailIcon, IndiaFlagWave, WhatsAppIcon, ChristmasTree } from './BrandIcons';
import { SITE } from '../data/site';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';
import { CodeAssembleSignature } from './CodeAssembleSignature';
import { FooterSnowPile } from './FooterSnowPile';

function formatIstNow(): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(new Date());
}

export function Footer() {
  const year = new Date().getFullYear();
  const { t } = useApp();
  const { activeFestival } = usePublicData();
  const [istTime, setIstTime] = useState<string>(() => formatIstNow());
  const [visitorCount, setVisitorCount] = useState<number | null>(() => {
    const cached = typeof window !== 'undefined' ? localStorage.getItem('shristicodex_last_visits') : null;
    const parsed = cached ? Number(cached) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  });

  useEffect(() => {
    const timer = window.setInterval(() => setIstTime(formatIstNow()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const alreadyCounted = sessionStorage.getItem('shristicodex_counted_v2') === '1';
    const endpoint = alreadyCounted
      ? 'https://abacus.jasoncameron.dev/get/shristicodex-netlify/visits'
      : 'https://abacus.jasoncameron.dev/hit/shristicodex-netlify/visits';

    const timerId = window.setTimeout(() => {
      fetch(endpoint)
        .then((res) => {
          if (!res.ok) throw new Error('Counter request failed');
          return res.json();
        })
        .then((data: { value?: number } | null) => {
          if (cancelled || !data || typeof data.value !== 'number') return;
          setVisitorCount(data.value);
          localStorage.setItem('shristicodex_last_visits', String(data.value));
          if (!alreadyCounted) {
            sessionStorage.setItem('shristicodex_counted_v2', '1');
          }
        })
        .catch(() => {
          if (!cancelled && visitorCount === null) {
            const localCount = Number(localStorage.getItem('shristicodex_last_visits') || '0');
            const next = alreadyCounted ? localCount : localCount + 1;
            localStorage.setItem('shristicodex_last_visits', String(next));
            if (!alreadyCounted) sessionStorage.setItem('shristicodex_counted_v2', '1');
            setVisitorCount(next);
          }
        });
    }, 600);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, []);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link to="/" className="brand-link" style={{ marginBottom: 16 }}>
              <img
                src={SITE.logo}
                alt={SITE.brandName}
                className="brand-logo"
                width={38}
                height={38}
              />
              <div className="brand-text">
                <span className="brand-name" style={{ color: '#fafafa' }}>
                  {SITE.brandName}
                </span>
                <span className="brand-tagline">{SITE.tagline}</span>
              </div>
            </Link>
            <p className="footer-desc">{t.footer.desc}</p>
            <div className="footer-badges">
              <span className="footer-pill">
                <span className="live-dot" /> {t.footer.accepting}
              </span>
              <span className="footer-pill">
                <ShieldCheck size={14} style={{ color: 'var(--accent-signal)' }} /> Udyam Registered MSME
              </span>
              <span className="footer-pill">
                <IndiaFlagWave width={20} height={14} /> India (en-IN)
              </span>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">{t.footer.solutions}</h3>
            <ul className="footer-list">
              <li>
                <Link to="/services">{t.services.websites.title}</Link>
              </li>
              <li>
                <Link to="/services">{t.services.webApps.title}</Link>
              </li>
              <li>
                <Link to="/services">{t.services.ecommerce.title}</Link>
              </li>
              <li>
                <Link to="/pricing">{t.nav.pricing}</Link>
              </li>
              <li>
                <Link to="/work">{t.nav.work}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">{t.footer.company}</h3>
            <ul className="footer-list">
              <li>
                <Link to="/work#process">{t.nav.process}</Link>
              </li>
              <li>
                <Link to="/about">{t.nav.about}</Link>
              </li>
              <li>
                <Link to="/faq">{t.nav.faq}</Link>
              </li>
              <li>
                <Link to="/quote">{t.nav.startProject}</Link>
              </li>
              <li>
                <Link to="/contact">{t.nav.contact}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">{t.footer.getInTouch}</h3>
            <ul className="footer-contact-list">
              <li>
                <GmailIcon size={16} />
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </li>
              <li>
                <Phone size={16} />
                <a href={`tel:${SITE.whatsappNumber}`}>{SITE.phoneDisplay}</a>
              </li>
              <li>
                <WhatsAppIcon size={16} />
                <a
                  href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.nav.chatOnWhatsapp} <ArrowUpRight size={13} style={{ display: 'inline' }} />
                </a>
              </li>
              <li>
                <Clock size={16} />
                <span>{SITE.businessHours}</span>
              </li>
            </ul>
            <p className="footer-hours-note">{SITE.availabilityNote}</p>
          </div>
        </div>

        <CodeAssembleSignature />

        <div className="footer-meta-bar">
          <div className="footer-meta-group">
            <span className="footer-meta-item">
              <Clock size={14} style={{ color: 'var(--accent-signal)' }} />
              <span>IST:</span>
              <strong>{istTime}</strong>
            </span>
            <span className="footer-meta-item">
              <Eye size={14} style={{ color: 'var(--accent-signal)' }} />
              <span>Total Visits:</span>
              <strong>{visitorCount !== null ? visitorCount.toLocaleString('en-IN') : '—'}</strong>
            </span>
          </div>
          <span className="footer-meta-item">
            <ShieldCheck size={14} style={{ color: 'var(--accent-lime)' }} />
            <span>Udyam Registered MSME · Government of India</span>
          </span>
        </div>

        <div className="footer-bottom">
          <p>
            © {year} {SITE.brandName} (Udyam Registered MSME). {t.footer.rights}
          </p>
          <div className="footer-legal">
            <Link to="/privacy-policy">{t.footer.privacy}</Link>
            <Link to="/terms">{t.footer.terms}</Link>
          </div>
        </div>
      </div>
      {activeFestival?.effect_type === 'christmas' && (
        <>
          <div className="footer-tree-spot" aria-hidden="true">
            <ChristmasTree size={118} />
          </div>
          <FooterSnowPile />
        </>
      )}
    </footer>
  );
}
