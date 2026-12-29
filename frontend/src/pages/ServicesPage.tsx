import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Code2, Globe, ShoppingBag } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { CtaBanner } from '../components/CtaBanner';
import { useApp } from '../context/AppContext';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function ServicesPage() {
  const { t } = useApp();

  usePageSeo({
    title: 'Services — Business Websites, Web Apps & E-Commerce',
    description:
      'The right digital solution starts with the right problem. Explore Business Websites, custom Web Applications, and E-Commerce Solutions by ShristiCodex.',
    path: '/services',
  });

  const serviceList = [
    {
      id: 'business-websites',
      icon: Globe,
      accent: 'blue',
      planParam: 'Business Website',
      techTags: ['React / Vite', 'SEO Ready', 'Mobile-First', 'WhatsApp CTA'],
      whatsappText:
        'Hi ShristiCodex, I am interested in a Business Website for my company. Can we discuss scope and timeline?',
      ...t.services.websites,
    },
    {
      id: 'web-applications',
      icon: Code2,
      accent: 'violet',
      planParam: 'Web Application',
      techTags: ['TypeScript', 'Custom Dashboards', 'Workflow Automation', 'API-First'],
      whatsappText:
        'Hi ShristiCodex, I need a custom Web Application / Business System. I would like to schedule a scope-first discussion.',
      ...t.services.webApps,
    },
    {
      id: 'ecommerce-solutions',
      icon: ShoppingBag,
      accent: 'cyan',
      planParam: 'E-Commerce Website',
      techTags: ['Storefront UI', 'Product Catalogue', 'Checkout UX', 'Order Ops'],
      whatsappText:
        'Hi ShristiCodex, I want to build an E-Commerce Solution for my brand. Can we talk about requirements?',
      ...t.services.ecommerce,
    },
  ];

  return (
    <>
      <section className="section-dark page-hero tech-grid">
        <AmbientAurora variant="hero" />
        <div className="container">
          <div className="page-hero-inner">
            <Reveal>
              <span className="eyebrow eyebrow-dark">{t.pages.services.eyebrow}</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                {t.pages.services.titlePrefix}
                <span className="text-gradient">{t.pages.services.titleAccent}</span>
              </h1>
              <p className="page-hero-lead">{t.pages.services.lead}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="service-spec-list">
            {serviceList.map((service, idx) => {
              const Icon = service.icon;
              return (
                <Reveal key={service.id} delay={idx * 0.07}>
                  <article className="card-light service-spec-row">
                    <div className="service-spec-head">
                      <div className={`service-icon-box service-icon-${service.accent}`}>
                        <Icon size={24} />
                      </div>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.07em',
                          color: 'var(--accent-cyan)',
                        }}
                      >
                        {service.eyebrow}
                      </span>
                      <h2 className="service-card-title" style={{ marginTop: 6 }}>{service.title}</h2>
                      <p className="service-card-desc" style={{ marginBottom: 14 }}>{service.summary}</p>
                      <div className="service-spec-meta">
                        <div>
                          <strong>{t.pages.services.bestForLabel}</strong>{' '}
                          <span style={{ color: 'var(--text-muted)' }}>{service.bestFor}</span>
                        </div>
                        <div style={{ marginTop: 4 }}>
                          <strong>{t.pages.services.timelineLabel}</strong>{' '}
                          <span style={{ color: 'var(--text-muted)' }}>{service.timeline}</span>
                        </div>
                      </div>
                    </div>

                    <div className="service-spec-body">
                      <ul className="check-list">
                        {service.deliverables.map((item) => (
                          <li key={item}>
                            <Check size={16} />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="stack-row" style={{ marginTop: 16, marginBottom: 0 }}>
                        {service.techTags.map((tag) => (
                          <span key={tag} className="stack-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="service-spec-actions">
                      <Link
                        to={`/quote?plan=${encodeURIComponent(service.planParam)}`}
                        className="btn btn-primary"
                      >
                        {t.pages.services.requestQuote} <ArrowUpRight size={16} />
                      </Link>
                      <a
                        href={buildWhatsAppUrl(service.whatsappText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-whatsapp"
                      >
                        <WhatsAppIcon size={17} /> WhatsApp
                      </a>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBanner title={t.pages.services.ctaTitle} description={t.pages.services.ctaDesc} />
    </>
  );
}
