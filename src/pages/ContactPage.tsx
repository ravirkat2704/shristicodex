import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Clock, Phone } from 'lucide-react';
import { GmailIcon, WhatsAppIcon } from '../components/BrandIcons';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { SITE } from '../data/site';
import { useApp } from '../context/AppContext';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

const ENQUIRY_TYPES = [
  'General Question',
  'New Website / Web App',
  'Annual Website Care',
  'Partnership / Other',
] as const;

export function ContactPage() {
  const { t } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [enquiryType, setEnquiryType] = useState<string>('General Question');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  usePageSeo({
    title: 'Contact Us — ShristiCodex',
    description:
      'Get in touch with ShristiCodex via WhatsApp, email, or our contact form. Monday–Saturday, 10:00 AM–6:00 PM IST.',
    path: '/contact',
  });

  const fallbackSummary = [
    `Hi ShristiCodex!`,
    `Name: ${name || '-'}`,
    `Topic: ${enquiryType}${subject ? ` — ${subject}` : ''}`,
    message ? `Message: ${message.slice(0, 400)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!consent) {
      setError('Please accept the privacy consent checkbox before sending.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'contact',
          name,
          email,
          phone,
          enquiryType,
          subject,
          message,
          consent,
          website,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Unable to send message right now.');
      }

      navigate('/thank-you', {
        state: {
          name,
          formType: 'contact',
          whatsappUrl: data.whatsappUrl || buildWhatsAppUrl(fallbackSummary),
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach the server. You can message us directly on WhatsApp below.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="section-dark page-hero tech-grid" style={{ paddingBottom: 56 }}>
        <AmbientAurora variant="hero" />
        <div className="container">
          <div className="page-hero-inner">
            <Reveal>
              <span className="eyebrow eyebrow-dark">{t.forms.contactHeroEyebrow}</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                {t.forms.contactHeroTitlePrefix}
                <span className="text-gradient">{t.forms.contactHeroTitleAccent}</span>
              </h1>
              <p className="page-hero-lead">{t.forms.contactHeroLead}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container">
          <div className="form-layout">
            <form className="form-card" onSubmit={handleSubmit}>
              <h2 className="display-md" style={{ marginBottom: 22 }}>
                {t.forms.contactFormTitle}
              </h2>

              <div className="form-grid form-grid-2">
                <div className="field-group">
                  <label htmlFor="contact-name" className="field-label">
                    {t.forms.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    className="field-input"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="contact-email" className="field-label">
                    {t.forms.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    className="field-input"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="contact-phone" className="field-label">
                    {t.forms.phoneLabel}
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    className="field-input"
                    placeholder="+91 98XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="contact-type" className="field-label">
                    {t.forms.enquiryTypeLabel}
                  </label>
                  <select
                    id="contact-type"
                    className="field-select"
                    value={enquiryType}
                    onChange={(e) => setEnquiryType(e.target.value)}
                  >
                    {ENQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field-group" style={{ marginTop: 18 }}>
                <label htmlFor="contact-subject" className="field-label">
                  {t.forms.subjectLabel}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  className="field-input"
                  placeholder="How can we help?"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="field-group" style={{ marginTop: 18 }}>
                <label htmlFor="contact-message" className="field-label">
                  {t.forms.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  required
                  className="field-textarea"
                  placeholder="Write your message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div className="honeypot-field" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <label className="consent-row" style={{ marginTop: 18 }}>
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>
                  {t.forms.consentText}{' '}
                  <Link to="/privacy-policy" style={{ color: 'var(--accent-cyan)', textDecoration: 'underline' }}>
                    {t.footer.privacy}
                  </Link>
                </span>
              </label>

              {error && (
                <div className="form-error" style={{ marginTop: 16 }}>
                  <p>{error}</p>
                  <a
                    href={buildWhatsAppUrl(fallbackSummary)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      marginTop: 8,
                      fontWeight: 700,
                      color: '#15803d',
                      textDecoration: 'underline',
                    }}
                  >
                    <WhatsAppIcon size={15} /> Send via WhatsApp instead ↗
                  </a>
                </div>
              )}

              <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? t.forms.sending : t.forms.sendMessage}
                  <ArrowUpRight size={17} />
                </button>
                <a
                  href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  <WhatsAppIcon size={17} /> {t.nav.chatOnWhatsapp}
                </a>
              </div>
            </form>

            <aside className="sidebar-info-card">
              <span className="eyebrow eyebrow-dark">Business Details</span>
              <h3 className="display-md" style={{ color: '#ffffff', marginTop: 14, marginBottom: 14 }}>
                {SITE.brandName}
              </h3>

              <ul className="footer-contact-list" style={{ marginBottom: 24 }}>
                <li>
                  <GmailIcon size={17} />
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                </li>
                <li>
                  <Phone size={17} />
                  <a href={`tel:${SITE.whatsappNumber}`}>{SITE.phoneDisplay}</a>
                </li>
                <li>
                  <WhatsAppIcon size={17} />
                  <a
                    href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp Direct
                  </a>
                </li>
                <li>
                  <Clock size={17} />
                  <span>{SITE.businessHours}</span>
                </li>
              </ul>

              <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{SITE.availabilityNote}</p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
