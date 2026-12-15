import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Globe,
  MessageCircle,
  Quote,
  ShoppingBag,
} from 'lucide-react';
import { Reveal } from '../components/MotionPrimitives';
import { HeroShowcaseDeck } from '../components/HeroShowcaseDeck';
import { BrowserMockup } from '../components/BrowserMockup';
import { LiveShowcase } from '../components/LiveShowcase';
import { LeadershipSection } from '../components/LeadershipSection';
import { CtaBanner } from '../components/CtaBanner';
import { CASE_STUDIES } from '../data/portfolio';
import { SERVICES } from '../data/services';
import { CARE_PLANS } from '../data/pricing';
import { PROCESS_STEPS, TESTIMONIALS } from '../data/site';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

const SERVICE_ICONS = {
  'business-websites': Globe,
  'web-applications': Code2,
  'ecommerce-solutions': ShoppingBag,
} as const;

const CAPABILITIES = [
  'Business Websites',
  'Web Applications',
  'E-Commerce Storefronts',
  'Booking & Catalogue Systems',
  'Inventory Dashboards',
  'Technical SEO & Speed',
];

export function HomePage() {
  usePageSeo({
    title: 'ShristiCodex — Digital Solutions | Business Websites, Web Apps & E-Commerce',
    description:
      'We design and build business websites, web applications and e-commerce solutions around how your business works. Clear requirements first.',
    path: '/',
  });

  return (
    <>
      {/* Editorial Hero Section */}
      <section className="hero-section tech-grid-light">
        <div className="container">
          <div className="hero-grid">
            <div>
              <Reveal>
                <span className="eyebrow eyebrow-light">
                  00 / Digital solutions for growing businesses
                </span>
              </Reveal>

              <Reveal delay={0.05}>
                <h1 className="display-xl" style={{ marginTop: 20, color: 'var(--text-primary)' }}>
                  Turn your ideas into <span className="text-accent-blue">digital solutions.</span>
                </h1>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="hero-lead">
                  We design and build business websites, web applications and e-commerce solutions around how your
                  business works. Clear requirements first. A considered plan before development begins.
                </p>
              </Reveal>

              <Reveal delay={0.15}>
                <div className="hero-ctas">
                  <Link to="/quote" className="btn btn-obsidian">
                    Start a Project <ArrowUpRight size={17} />
                  </Link>
                  <a
                    href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp"
                  >
                    <MessageCircle size={17} /> Chat on WhatsApp
                  </a>
                  <Link to="/work" className="btn btn-ghost-light">
                    View Work
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.2}>
                <div className="hero-trust-strip">
                  <div>
                    <div className="trust-metric-val">Scope-First</div>
                    <div className="trust-metric-label">Written plan before code</div>
                  </div>
                  <div>
                    <div className="trust-metric-val">100% Ownership</div>
                    <div className="trust-metric-label">Your domain, code &amp; data</div>
                  </div>
                  <div>
                    <div className="trust-metric-val">Founder-Led</div>
                    <div className="trust-metric-label">Direct WhatsApp &amp; email access</div>
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.12}>
              <HeroShowcaseDeck />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Capabilities Marquee */}
      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-track">
          {[...CAPABILITIES, ...CAPABILITIES].map((cap, idx) => (
            <span key={`${cap}-${idx}`} className="marquee-item">
              <span className="marquee-dot" />
              <span>{cap}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 01 / Services Overview */}
      <section className="section">
        <div className="container">
          <div className="section-header-split">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <Reveal>
                <span className="eyebrow eyebrow-light">01 / What We Build</span>
                <h2 className="display-lg" style={{ marginTop: 14 }}>
                  Built around your business, not a generic template.
                </h2>
                <p className="section-desc">
                  Whether you need a sharp website to win trust or a custom web app to streamline operations, we
                  scope and build it cleanly.
                </p>
              </Reveal>
            </div>
            <Link to="/services" className="btn btn-ghost-light">
              Explore Services <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {SERVICES.map((service, idx) => {
              const Icon = SERVICE_ICONS[service.id as keyof typeof SERVICE_ICONS] ?? Globe;
              return (
                <Reveal key={service.id} delay={idx * 0.06}>
                  <article className="card-light service-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div className={`service-icon-box service-icon-${service.accent}`}>
                        <Icon size={23} />
                      </div>
                      <span className="timeline-tag">{service.timeline}</span>
                    </div>
                    <h3 className="service-card-title">{service.title}</h3>
                    <p className="service-card-desc">{service.summary}</p>
                    <ul className="check-list">
                      {service.deliverables.slice(0, 3).map((item) => (
                        <li key={item}>
                          <Check size={16} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="service-card-footer">
                      <Link
                        to={`/quote?plan=${encodeURIComponent(service.title)}`}
                        className="btn btn-ghost-light"
                        style={{ padding: '10px 18px', fontSize: '0.86rem' }}
                      >
                        Get a Quote <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 02 / Live Interactive Website Demos */}
      <section className="section section-dark tech-grid">
        <div className="container">
          <div className="section-header-split">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <Reveal>
                <span className="eyebrow eyebrow-dark">02 / Live Interactive Demos</span>
                <h2 className="display-lg" style={{ marginTop: 14, color: '#ffffff' }}>
                  Built by ShristiCodex. <span className="text-gradient">Yours can be next.</span>
                </h2>
                <p className="section-desc" style={{ color: '#cbd5e1' }}>
                  Explore Aurelle Cafe, Vayra Fashion, and Sip &amp; Crumb—real websites crafted for speed and
                  conversion.
                </p>
              </Reveal>
            </div>
            <Link to="/quote" className="btn btn-lime">
              Build One Like This <ArrowUpRight size={16} />
            </Link>
          </div>

          <LiveShowcase />
        </div>
      </section>

      {/* 03 / Selected Case Studies */}
      <section className="section section-paper">
        <div className="container">
          <div className="section-header-split">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <Reveal>
                <span className="eyebrow eyebrow-light">03 / Selected Work</span>
                <h2 className="display-lg" style={{ marginTop: 14 }}>
                  Systems designed for clarity and conversion.
                </h2>
                <p className="section-desc">
                  Explore how we combine customer-facing storefronts with practical operations dashboards.
                </p>
              </Reveal>
            </div>
            <Link to="/work" className="btn btn-ghost-light">
              View All Case Studies <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-2">
            {CASE_STUDIES.map((study, idx) => (
              <Reveal key={study.slug} delay={idx * 0.06}>
                <article className="card-light portfolio-card">
                  <BrowserMockup
                    src={study.heroImage}
                    alt={`${study.title} preview`}
                    urlLabel={`shristicodex.in/work/${study.slug}`}
                  />
                  <div className="portfolio-card-body">
                    <div className="portfolio-meta">
                      <span className="category-badge">{study.category}</span>
                      <span className="timeline-tag">{study.timeline}</span>
                    </div>
                    <h3 className="portfolio-title">{study.title}</h3>
                    <p className="portfolio-tagline">{study.tagline}</p>
                    <Link to={`/work/${study.slug}`} className="portfolio-link">
                      Read Case Study <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 04 / How We Work */}
      <section className="section">
        <div className="container">
          <div className="section-header-split">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <Reveal>
                <span className="eyebrow eyebrow-light">04 / How We Work</span>
                <h2 className="display-lg" style={{ marginTop: 14 }}>
                  Good digital work starts before the code.
                </h2>
                <p className="section-desc">
                  A predictable 4-step process that keeps scope, timelines, and expectations crystal clear.
                </p>
              </Reveal>
            </div>
            <Link to="/process" className="btn btn-ghost-light">
              Full Process <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-4">
            {PROCESS_STEPS.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.06}>
                <div className="card-light process-step-card">
                  <div className="step-number">{item.step}</div>
                  <div className="step-subtitle">{item.subtitle}</div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: 10 }}>{item.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 05 / Pricing Preview */}
      <section className="section section-paper">
        <div className="container">
          <div className="section-header-split">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <Reveal>
                <span className="eyebrow eyebrow-light">05 / Pricing &amp; Care</span>
                <h2 className="display-lg" style={{ marginTop: 14 }}>
                  Custom project quotes. Predictable annual care.
                </h2>
                <p className="section-desc">
                  Every project is scoped to your exact needs. Keep your site healthy year-round with our Annual
                  Website Care plans.
                </p>
              </Reveal>
            </div>
            <Link to="/pricing" className="btn btn-ghost-light">
              View All Pricing <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {CARE_PLANS.map((plan, idx) => (
              <Reveal key={plan.id} delay={idx * 0.06}>
                <div className={`card-light pricing-card ${plan.badge ? 'is-featured' : ''}`}>
                  {plan.badge && <span className="pricing-badge">{plan.badge}</span>}
                  <h3 style={{ fontSize: '1.3rem' }}>{plan.title}</h3>
                  <div className="pricing-price">{plan.annualPrice}</div>
                  <div className="pricing-sub">{plan.monthlyEquivalent} · billed annually</div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: 18 }}>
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
                    <Link to={`/quote?plan=${encodeURIComponent(plan.planParam)}`} className="btn btn-obsidian">
                      Choose {plan.title}
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 06 / Leadership & Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-header-split">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <Reveal>
                <span className="eyebrow eyebrow-light">06 / Leadership</span>
                <h2 className="display-lg" style={{ marginTop: 14 }}>
                  Meet the people behind ShristiCodex.
                </h2>
                <p className="section-desc">
                  Direct access to the founders leading your engineering, strategy, and brand growth.
                </p>
              </Reveal>
            </div>
            <Link to="/about" className="btn btn-ghost-light">
              About Us <ArrowRight size={16} />
            </Link>
          </div>

          <LeadershipSection />

          <div className="grid-3" style={{ marginTop: 32 }}>
            {TESTIMONIALS.map((item, idx) => (
              <Reveal key={item.author} delay={idx * 0.06}>
                <div className="card-light testimonial-card">
                  <Quote size={24} style={{ color: 'var(--accent-blue-deep)', marginBottom: 14 }} />
                  <p className="testimonial-quote">“{item.quote}”</p>
                  <div className="testimonial-author">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.author}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{item.role}</div>
                    </div>
                    <span className="category-badge">{item.tag}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
