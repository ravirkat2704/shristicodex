import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { CtaBanner } from '../components/CtaBanner';
import { ScopeEstimator } from '../components/ScopeEstimator';
import { PROJECT_PRICING, type ProjectPricingTier } from '../data/pricing';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl } from '../utils/whatsapp';

function parseFeatures(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function PricingPage() {
  const { t } = useApp();
  const { loadedFromDb, packages } = usePublicData();

  const dbProjectTiers: ProjectPricingTier[] = packages
    .filter((p) => p.kind === 'project')
    .map((p) => ({
      id: p.slug,
      title: p.title,
      priceLabel: p.price_label,
      startingAt: p.subtitle,
      badge: p.badge || undefined,
      description: p.description,
      includes: parseFeatures(p.features_json),
      planParam: p.plan_param || p.title,
      whatsappText: p.whatsapp_text || `Hi ShristiCodex, I would like a quote for ${p.title}.`,
    }));

  const dbCarePlans = packages
    .filter((p) => p.kind === 'care')
    .map((p) => ({
      id: p.slug,
      title: p.title,
      annualPrice: p.price_label,
      monthlyEquivalent: p.subtitle,
      badge: p.badge || undefined,
      description: p.description,
      features: parseFeatures(p.features_json),
      planParam: p.plan_param || p.title,
    }));

  const projectTiers = loadedFromDb ? dbProjectTiers : PROJECT_PRICING;
  const carePlans = loadedFromDb ? dbCarePlans : t.carePlans;
  usePageSeo({
    title: 'Pricing — Project Quotes & Annual Website Care',
    description:
      'Transparent, scope-first project quotes for websites, web apps, and e-commerce, plus predictable Annual Website Care plans starting at ₹6,999/year.',
    path: '/pricing',
  });

  return (
    <>
      <section className="section-dark page-hero tech-grid">
        <AmbientAurora variant="hero" />
        <div className="container">
          <div className="page-hero-inner">
            <Reveal>
              <span className="eyebrow eyebrow-dark">{t.pages.pricing.eyebrow}</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                {t.pages.pricing.titlePrefix}
                <span className="text-gradient">{t.pages.pricing.titleAccent}</span>
              </h1>
              <p className="page-hero-lead">{t.pages.pricing.lead}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 1: One-Time Project Costs */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <Reveal>
              <span className="eyebrow eyebrow-light">{t.pages.pricing.sec1Eyebrow}</span>
              <h2 className="display-lg" style={{ marginTop: 14 }}>
                {t.pages.pricing.sec1Title}
              </h2>
              <p className="section-desc">{t.pages.pricing.sec1Desc}</p>
            </Reveal>
          </div>

          <Reveal>
            <ScopeEstimator />
          </Reveal>

          {projectTiers.length === 0 ? (
            <div className="card-light" style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
              Custom project quotes are available on request — reach out via{' '}
              <Link to="/quote" style={{ color: 'var(--accent-blue)' }}>Get a Quote</Link>.
            </div>
          ) : (
            <div className="grid-3">
              {projectTiers.map((tier, idx) => (
              <Reveal key={tier.id} delay={idx * 0.08}>
                <div className={`card-light pricing-card ${tier.badge ? 'is-featured' : ''}`}>
                  {tier.badge && <span className="pricing-badge">{tier.badge}</span>}
                  <h3 style={{ fontSize: '1.35rem' }}>{tier.title}</h3>
                  <div className="pricing-price" style={{ fontSize: '1.45rem', color: 'var(--accent-blue-deep)' }}>
                    {tier.priceLabel}
                  </div>
                  <div className="pricing-sub" style={{ marginTop: 4, fontWeight: 600 }}>
                    {tier.startingAt}
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', margin: '8px 0 18px' }}>
                    {tier.description}
                  </p>
                  <ul className="check-list">
                    {tier.includes.map((item) => (
                      <li key={item}>
                        <Check size={16} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pricing-actions">
                    <Link
                      to={`/quote?plan=${encodeURIComponent(tier.planParam)}`}
                      className="btn btn-primary"
                    >
                      Request Quote <ArrowUpRight size={16} />
                    </Link>
                    <a
                      href={buildWhatsAppUrl(tier.whatsappText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost-light"
                    >
                      <WhatsAppIcon size={16} /> Chat on WhatsApp
                    </a>
                  </div>
                </div>
              </Reveal>
              ))}
            </div>
          )}

          <Reveal delay={0.1}>
            <div className="card-light" style={{ marginTop: 32, padding: 28 }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 12 }}>{t.pages.pricing.policyTitle}</h3>
              <ul className="check-list">
                {t.pages.pricing.policyNotes.map((note) => (
                  <li key={note}>
                    <Check size={16} />
                    <span style={{ color: 'var(--text-muted)' }}>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 2: Annual Website Care */}
      <section className="section section-paper tech-grid-light">
        <div className="container">
          <div className="section-header">
            <Reveal>
              <span className="eyebrow eyebrow-light">{t.pages.pricing.sec2Eyebrow}</span>
              <h2 className="display-lg" style={{ marginTop: 14 }}>
                {t.pages.pricing.sec2Title}
              </h2>
              <p className="section-desc">{t.pages.pricing.sec2Desc}</p>
            </Reveal>
          </div>

          {carePlans.length === 0 ? (
            <div className="card-light" style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
              Annual care plans are currently being updated. Contact us on WhatsApp for custom maintenance.
            </div>
          ) : (
            <div className="grid-3">
              {carePlans.map((plan, idx) => (
              <Reveal key={plan.id} delay={idx * 0.08}>
                <div className={`card-light pricing-card ${plan.badge ? 'is-featured' : ''}`}>
                  {plan.badge && <span className="pricing-badge">{plan.badge}</span>}
                  <h3 style={{ fontSize: '1.35rem' }}>{plan.title}</h3>
                  <div className="pricing-price">{plan.annualPrice}</div>
                  <div className="pricing-sub">
                    {plan.monthlyEquivalent} · {t.sections.billedAnnually}
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', marginBottom: 18 }}>
                    {plan.description}
                  </p>
                  <ul className="check-list">
                    {plan.features.map((feat) => (
                      <li key={feat}>
                        <Check size={16} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pricing-actions">
                    <Link
                      to={`/quote?plan=${encodeURIComponent(plan.planParam)}`}
                      className="btn btn-primary"
                    >
                      {t.sections.choosePlan} {plan.title} <ArrowUpRight size={16} />
                    </Link>
                    <a
                      href={buildWhatsAppUrl(`Hi ShristiCodex, I am interested in ${plan.planParam}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-whatsapp"
                    >
                      <WhatsAppIcon size={16} /> {t.nav.whatsapp}
                    </a>
                  </div>
                </div>
              </Reveal>
              ))}
            </div>
          )}

          <Reveal delay={0.1}>
            <div className="card-light" style={{ marginTop: 32, padding: 28 }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 12 }}>{t.pages.pricing.policyTitle}</h3>
              <ul className="check-list">
                {t.pages.pricing.policyNotes.map((note) => (
                  <li key={note}>
                    <Check size={16} />
                    <span style={{ color: 'var(--text-muted)' }}>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
