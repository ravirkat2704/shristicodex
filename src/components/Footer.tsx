import { Link } from 'react-router-dom';
import { Phone, Clock, ArrowUpRight } from 'lucide-react';
import { GmailIcon, WhatsAppIcon } from './BrandIcons';
import { SITE } from '../data/site';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';
import { CodeAssembleSignature } from './CodeAssembleSignature';

export function Footer() {
  const year = new Date().getFullYear();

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
                <span className="brand-name">{SITE.brandName}</span>
                <span className="brand-tagline">{SITE.tagline}</span>
              </div>
            </Link>
            <p className="footer-desc">
              We design and build business websites, web applications, and e-commerce solutions around how your
              business works. Clear requirements first.
            </p>
            <div className="footer-badges">
              <span className="footer-pill">
                <span className="live-dot" /> Accepting New Projects
              </span>
              <span className="footer-pill">India (en-IN)</span>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Solutions</h3>
            <ul className="footer-list">
              <li>
                <Link to="/services">Business Websites</Link>
              </li>
              <li>
                <Link to="/services">Web Applications</Link>
              </li>
              <li>
                <Link to="/services">E-Commerce Solutions</Link>
              </li>
              <li>
                <Link to="/pricing">Annual Website Care</Link>
              </li>
              <li>
                <Link to="/work">Selected Work</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Company</h3>
            <ul className="footer-list">
              <li>
                <Link to="/process">Our Process</Link>
              </li>
              <li>
                <Link to="/about">About ShristiCodex</Link>
              </li>
              <li>
                <Link to="/faq">FAQs</Link>
              </li>
              <li>
                <Link to="/quote">Request a Quote</Link>
              </li>
              <li>
                <Link to="/contact">Contact Us</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Get in Touch</h3>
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
                  Chat on WhatsApp <ArrowUpRight size={13} style={{ display: 'inline' }} />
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
          <p>© {year} {SITE.brandName}. All rights reserved.</p>
          <div className="footer-legal">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
