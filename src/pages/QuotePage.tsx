import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Clock, Phone, ShieldCheck } from 'lucide-react';
import { GmailIcon, WhatsAppIcon } from '../components/BrandIcons';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { SITE } from '../data/site';
import { useApp } from '../context/AppContext';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const PROJECT_TYPES = [
  'Business Website',
  'Web Application',
  'E-Commerce Website',
  'Other Project',
] as const;

const BUDGET_OPTIONS = [
  '₹15,000–₹25,000',
  '₹25,000–₹50,000',
  '₹50,000–₹1,00,000',
  'Above ₹1,00,000',
  'Need scope guidance',
] as const;

const TIMELINE_OPTIONS = [
  'As soon as possible',
  'Within 2–4 weeks',
  'Within 1–2 months',
  'Flexible / Exploring',
] as const;

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function QuotePage() {
  const { t } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialPlan = searchParams.get('plan') || '';
  const initialBudget = searchParams.get('budget') || '';

  const matchedProjectType = useMemo(() => {
    const lower = initialPlan.toLowerCase();
    if (lower.includes('application')) return 'Web Application';
    if (lower.includes('commerce')) return 'E-Commerce Website';
    if (lower.includes('website')) return 'Business Website';
    if (lower.includes('care')) return 'Other Project';
    return 'Business Website';
  }, [initialPlan]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [projectType, setProjectType] = useState<string>(matchedProjectType);
  const [budget, setBudget] = useState<string>(
    BUDGET_OPTIONS.includes(initialBudget as (typeof BUDGET_OPTIONS)[number])
      ? initialBudget
      : '₹25,000–₹50,000'
  );
  const [timeline, setTimeline] = useState<string>('Within 2–4 weeks');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [description, setDescription] = useState(
    initialPlan && matchedProjectType === 'Other Project'
      ? `Interested in: ${initialPlan}\n\n`
      : ''
  );
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  usePageSeo({
    title: 'Request a Quote — Start Your Project',
    description:
      'Share your project requirements with ShristiCodex for a clear scope, honest feasibility check, and custom quote.',
    path: '/quote',
  });

  const wordCount = countWords(description);
  const isOverLimit = wordCount > 300;

  const fallbackSummary = [
    `Hi ShristiCodex! I'd like to request a quote:`,
    `Name: ${name || '-'}`,
    `Business: ${businessName || '-'}`,
    `Project Type: ${projectType}`,
    `Budget: ${budget}`,
    `Timeline: ${timeline}`,
    description ? `Details: ${description.slice(0, 400)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (isOverLimit) {
      setError('Please keep your project description within 300 words.');
      return;
    }
    if (!consent) {
      setError('Please accept the privacy consent checkbox to submit your enquiry.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'quote',
          name,
          email,
          phone,
          businessName,
          projectType,
          budget,
          timeline,
          referenceUrl,
          description,
          consent,
          website,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Unable to submit enquiry right now.');
      }

      navigate('/thank-you', {
        state: {
          name,
          formType: 'quote',
          whatsappUrl: data.whatsappUrl || buildWhatsAppUrl(fallbackSummary),
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach the server. You can send your summary directly on WhatsApp below.'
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
              <span className="eyebrow eyebrow-dark">{t.forms.quoteHeroEyebrow}</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                {t.forms.quoteHeroTitlePrefix}
                <span className="text-gradient">{t.forms.quoteHeroTitleAccent}</span>
              </h1>
              <p className="page-hero-lead">{t.forms.quoteHeroLead}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container">
          <div className="form-layout">
            <form className="form-card" onSubmit={handleSubmit}>
              <h2 className="display-md" style={{ marginBottom: 22 }}>
                {t.forms.quoteFormTitle}
              </h2>

              <div className="form-grid form-grid-2">
                <div className="field-group">
                  <label htmlFor="quote-name" className="field-label">
                    {t.forms.nameLabel}
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    required
                    className="field-input"
                    placeholder="e.g. Aarav Mehta"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="quote-email" className="field-label">
                    {t.forms.emailLabel}
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    required
                    className="field-input"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="quote-phone" className="field-label">
                    {t.forms.phoneLabel}
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    required
                    className="field-input"
                    placeholder="+91 98XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="quote-business" className="field-label">
                    {t.forms.businessLabel}
                  </label>
                  <input
                    id="quote-business"
                    type="text"
                    className="field-input"
                    placeholder="Your company name"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="quote-type" className="field-label">
                    {t.forms.projectTypeLabel}
                  </label>
                  <select
                    id="quote-type"
                    className="field-select"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                  >
                    {PROJECT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="quote-budget" className="field-label">
                    {t.forms.budgetLabel}
                  </label>
                  <select
                    id="quote-budget"
                    className="field-select"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                  >
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="quote-timeline" className="field-label">
                    {t.forms.timelineLabel}
                  </label>
                  <select
                    id="quote-timeline"
                    className="field-select"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                  >
                    {TIMELINE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="quote-ref" className="field-label">
                    {t.forms.referenceLabel}
                  </label>
                  <input
                    id="quote-ref"
                    type="url"
                    className="field-input"
                    placeholder="https://example.com"
                    value={referenceUrl}
                    onChange={(e) => setReferenceUrl(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group" style={{ marginTop: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="quote-desc" className="field-label">
                    {t.forms.descriptionLabel}
                  </label>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      color: isOverLimit ? '#dc2626' : 'var(--text-muted)',
                      fontWeight: isOverLimit ? 700 : 500,
                    }}
                  >
                    {wordCount} / 300 words
                  </span>
                </div>
                <textarea
                  id="quote-desc"
                  required
                  className="field-textarea"
                  placeholder="Describe what your business does, key pages or features you need, and what problem you want to solve..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Honeypot field */}
              <div className="honeypot-field" aria-hidden="true">
                <label htmlFor="quote-website">Website</label>
                <input
                  id="quote-website"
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
                    <WhatsAppIcon size={15} /> Send this summary on WhatsApp instead ↗
                  </a>
                </div>
              )}

              <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? t.forms.sending : t.forms.submitQuote}
                  <ArrowUpRight size={17} />
                </button>
                <a
                  href={buildWhatsAppUrl(fallbackSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  <WhatsAppIcon size={17} /> {t.forms.preferWhatsapp}
                </a>
              </div>
            </form>

            <aside className="sidebar-info-card">
              <span className="eyebrow eyebrow-dark">{t.footer.getInTouch}</span>
              <h3 className="display-md" style={{ color: '#ffffff', marginTop: 14, marginBottom: 12 }}>
                {t.forms.directTitle}
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '0.94rem', marginBottom: 24 }}>{t.forms.directDesc}</p>

              <ul className="footer-contact-list" style={{ marginBottom: 24 }}>
                <li>
                  <Phone size={17} />
                  <span>{SITE.phoneDisplay}</span>
                </li>
                <li>
                  <GmailIcon size={17} />
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                </li>
                <li>
                  <Clock size={17} />
                  <span>{SITE.businessHours}</span>
                </li>
              </ul>

              <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: 24 }}>{SITE.availabilityNote}</p>

              <div
                style={{
                  padding: 16,
                  borderRadius: 14,
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                }}
              >
                <ShieldCheck size={20} color="#c8ef57" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>{t.forms.zeroObligation}</div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
