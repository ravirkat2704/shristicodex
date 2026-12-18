import { Link } from 'react-router-dom';
import { Phone, Clock, ArrowUpRight } from 'lucide-react';
import { GmailIcon, WhatsAppIcon } from './BrandIcons';
import { SITE } from '../data/site';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';
import { CodeAssembleSignature } from './CodeAssembleSignature';

export function Footer() {
  const year = new Date().getFullYear();
  const { t } = useApp();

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
              <span className="footer-pill">India (en-IN)</span>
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
                <Link to="/process">{t.nav.process}</Link>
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

        <div className="footer-bottom">
          <p>
            © {year} {SITE.brandName}. {t.footer.rights}
          </p>
          <div className="footer-legal">
            <Link to="/privacy-policy">{t.footer.privacy}</Link>
            <Link to="/terms">{t.footer.terms}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
