import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { CtaBanner } from '../components/CtaBanner';
import { CARE_PLANS, CARE_POLICY_NOTES, PROJECT_PRICING } from '../data/pricing';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function PricingPage() {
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
              <span className="eyebrow eyebrow-dark">Pricing</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                Clear scope first. <span className="text-gradient">Predictable care after.</span>
              </h1>
              <p className="page-hero-lead">
                One-time builds are quoted around your exact requirements so you never pay for bloated features. Once
                live, choose an optional Annual Website Care plan for year-round peace of mind.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div className="card-light" style={{ marginTop: 32, padding: 28 }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 12 }}>Scope &amp; Care Policy</h3>
              <ul className="check-list">
                {CARE_POLICY_NOTES.map((note) => (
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

      {/* Section 1: One-Time Project Costs */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <Reveal>
              <span className="eyebrow eyebrow-light">Section 1 · One-Time Project Costs</span>
              <h2 className="display-lg" style={{ marginTop: 14 }}>
                Every project starts with a clear scope.
              </h2>
              <p className="section-desc">
                Share your goals and we will prepare a written scope and fixed milestone quote before development
                begins.
              </p>
            </Reveal>
          </div>

          <div className="grid-3">
            {PROJECT_PRICING.map((tier, idx) => (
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

          <Reveal delay={0.1}>
            <div className="card-light" style={{ marginTop: 32, padding: 28 }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 12 }}>Scope &amp; Care Policy</h3>
              <ul className="check-list">
                {CARE_POLICY_NOTES.map((note) => (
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
              <span className="eyebrow eyebrow-light">Section 2 · Annual Website Care</span>
              <h2 className="display-lg" style={{ marginTop: 14 }}>
                Choose the care your website needs.
              </h2>
              <p className="section-desc">
                Keep your website fast, accurate, and monitored all year without worrying about ad-hoc developer fees.
              </p>
            </Reveal>
          </div>

          <div className="grid-3">
            {CARE_PLANS.map((plan, idx) => (
              <Reveal key={plan.id} delay={idx * 0.08}>
                <div className={`card-light pricing-card ${plan.badge ? 'is-featured' : ''}`}>
                  {plan.badge && <span className="pricing-badge">{plan.badge}</span>}
                  <h3 style={{ fontSize: '1.35rem' }}>{plan.title}</h3>
                  <div className="pricing-price">{plan.annualPrice}</div>
                  <div className="pricing-sub">{plan.monthlyEquivalent} · billed annually</div>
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
                      Select {plan.title} <ArrowUpRight size={16} />
                    </Link>
                    <a
                      href={buildWhatsAppUrl(plan.whatsappText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-whatsapp"
                    >
                      <WhatsAppIcon size={16} /> Ask on WhatsApp
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="card-light" style={{ marginTop: 32, padding: 28 }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 12 }}>Scope &amp; Care Policy</h3>
              <ul className="check-list">
                {CARE_POLICY_NOTES.map((note) => (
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
