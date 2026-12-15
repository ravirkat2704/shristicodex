import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Code2, Globe, ShoppingBag } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { CtaBanner } from '../components/CtaBanner';
import { SERVICES } from '../data/services';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const ICONS = {
  'business-websites': Globe,
  'web-applications': Code2,
  'ecommerce-solutions': ShoppingBag,
} as const;

export function ServicesPage() {
  usePageSeo({
    title: 'Services — Business Websites, Web Apps & E-Commerce',
    description:
      'The right digital solution starts with the right problem. Explore Business Websites, custom Web Applications, and E-Commerce Solutions by ShristiCodex.',
    path: '/services',
  });

  return (
    <>
      <section className="section-dark page-hero tech-grid">
        <AmbientAurora variant="hero" />
        <div className="container">
          <div className="page-hero-inner">
            <Reveal>
              <span className="eyebrow eyebrow-dark">Our Services</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                The right digital solution starts with the <span className="text-gradient">right problem.</span>
              </h1>
              <p className="page-hero-lead">
                We do not push one-size-fits-all packages. Every engagement begins by mapping your business goals,
                customer journey, and operational workflow.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-3">
            {SERVICES.map((service, idx) => {
              const Icon = ICONS[service.id as keyof typeof ICONS] ?? Globe;
              return (
                <Reveal key={service.id} delay={idx * 0.08}>
                  <article className="card-light service-card">
                    <div className={`service-icon-box service-icon-${service.accent}`}>
                      <Icon size={24} />
                    </div>
                    <span
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'var(--accent-blue-deep)',
                        marginBottom: 6,
                      }}
                    >
                      {service.eyebrow}
                    </span>
                    <h2 className="service-card-title">{service.title}</h2>
                    <p className="service-card-desc">{service.summary}</p>

                    <div
                      style={{
                        padding: '12px 14px',
                        background: 'var(--bg-paper)',
                        borderRadius: 12,
                        marginBottom: 18,
                        fontSize: '0.85rem',
                      }}
                    >
                      <strong>Best for:</strong> <span style={{ color: 'var(--text-muted)' }}>{service.bestFor}</span>
                      <div style={{ marginTop: 4 }}>
                        <strong>Typical timeline:</strong>{' '}
                        <span style={{ color: 'var(--text-muted)' }}>{service.timeline}</span>
                      </div>
                    </div>

                    <ul className="check-list">
                      {service.deliverables.map((item) => (
                        <li key={item}>
                          <Check size={16} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="stack-row" style={{ marginTop: 18, marginBottom: 0 }}>
                      {service.techTags.map((tag) => (
                        <span key={tag} className="stack-tag">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="service-card-footer">
                      <Link
                        to={`/quote?plan=${encodeURIComponent(service.title)}`}
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                      >
                        Request Quote <ArrowUpRight size={16} />
                      </Link>
                      <a
                        href={buildWhatsAppUrl(service.whatsappText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-whatsapp"
                        style={{ paddingInline: 16 }}
                        aria-label={`Chat on WhatsApp about ${service.title}`}
                      >
                        <WhatsAppIcon size={17} />
                      </a>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Not sure which solution fits your business?"
        description="Tell us what you are trying to achieve in plain language. We will help you choose the simplest, highest-ROI path."
      />
    </>
  );
}
