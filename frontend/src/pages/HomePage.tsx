import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Globe,
  Quote,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { Reveal } from '../components/MotionPrimitives';
import { BrowserMockup } from '../components/BrowserMockup';
import { LiveShowcase } from '../components/LiveShowcase';
import { LeadershipSection } from '../components/LeadershipSection';
import { CtaBanner } from '../components/CtaBanner';
import { CASE_STUDIES } from '../data/portfolio';
import { TESTIMONIALS } from '../data/site';
import { useApp } from '../context/AppContext';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

export function HomePage() {
  const { t } = useApp();

  usePageSeo({
    title: 'ShristiCodex — Digital Solutions | Business Websites, Web Apps & E-Commerce',
    description:
      'We design and build business websites, web applications and e-commerce solutions around how your business works. Clear requirements first.',
    path: '/',
  });

  const serviceCards = [
    {
      id: 'business-websites',
      icon: Globe,
      accent: 'blue',
      plan: 'Business Website',
      ...t.services.websites,
    },
    {
      id: 'web-applications',
      icon: Code2,
      accent: 'violet',
      plan: 'Web Application',
      ...t.services.webApps,
    },
    {
      id: 'ecommerce-solutions',
      icon: ShoppingBag,
      accent: 'cyan',
      plan: 'E-Commerce Website',
      ...t.services.ecommerce,
    },
  ];

  const [activeBlueprintIdx, setActiveBlueprintIdx] = useState(0);
  const activeBlueprint = serviceCards[activeBlueprintIdx] ?? serviceCards[0];

  return (
    <div>
      {/* Split Interactive Agency Hero */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-split-grid">
            <div className="hero-left-col">
              <Reveal>
                <span className="eyebrow eyebrow-light">{t.hero.eyebrow}</span>
              </Reveal>

              <Reveal delay={0.05}>
                <h1 className="display-xl" style={{ marginTop: 18, color: 'var(--text-primary)' }}>
                  {t.hero.headlinePrefix}
                  <span className="text-accent-blue">{t.hero.headlineAccent}</span>
                </h1>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="hero-lead" style={{ marginInline: 0 }}>
                  {t.hero.lead}
                </p>
              </Reveal>

              <Reveal delay={0.15}>
                <div className="hero-ctas" style={{ justifyContent: 'flex-start' }}>
                  <Link to="/quote" className="btn btn-primary">
                    {t.hero.ctaPrimary} <ArrowUpRight size={17} />
                  </Link>
                  <a
                    href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp"
                  >
                    <WhatsAppIcon size={17} /> {t.hero.ctaWhatsapp}
                  </a>
                  <Link to="/work" className="btn btn-ghost-light">
                    {t.hero.ctaWork}
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.2}>
                <div className="hero-trust-strip" style={{ justifyContent: 'flex-start' }}>
                  <div>
                    <div className="trust-metric-val">{t.hero.metrics.m1Title}</div>
                    <div className="trust-metric-label">{t.hero.metrics.m1Sub}</div>
                  </div>
                  <div>
                    <div className="trust-metric-val">{t.hero.metrics.m2Title}</div>
                    <div className="trust-metric-label">{t.hero.metrics.m2Sub}</div>
                  </div>
                  <div>
                    <div className="trust-metric-val">{t.hero.metrics.m3Title}</div>
                    <div className="trust-metric-label">{t.hero.metrics.m3Sub}</div>
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.12}>
              <div className="hero-blueprint-card">
                <div className="blueprint-header">
                  <span className="blueprint-badge">
                    <Sparkles size={13} /> Interactive Scope Explorer
                  </span>
                  <div className="blueprint-tabs" role="tablist" aria-label="Project types">
                    {serviceCards.map((item, idx) => {
                      const active = idx === activeBlueprintIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          className={`blueprint-tab ${active ? 'is-active' : ''}`}
                          onClick={() => setActiveBlueprintIdx(idx)}
                        >
                          {active && (
                            <motion.span
                              layoutId="hero-blueprint-pill"
                              className="blueprint-tab-bg"
                              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            />
                          )}
                          <span style={{ position: 'relative', zIndex: 1 }}>{item.plan}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeBlueprint.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="blueprint-body"
                  >
                    <div className="blueprint-meta-row">
                      <span className="blueprint-eyebrow">{activeBlueprint.eyebrow}</span>
                      <span className="blueprint-timeline">{activeBlueprint.timeline}</span>
                    </div>
                    <h2 className="blueprint-title">{activeBlueprint.title}</h2>
                    <p className="blueprint-desc">{activeBlueprint.summary}</p>
                    <ul className="check-list" style={{ marginBottom: 20 }}>
                      {activeBlueprint.deliverables.slice(0, 4).map((d) => (
                        <li key={d}>
                          <Check size={15} />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      <Link
                        to={`/quote?plan=${encodeURIComponent(activeBlueprint.plan)}`}
                        className="btn btn-primary"
                        style={{ padding: '10px 18px', fontSize: '0.86rem' }}
                      >
                        Quote {activeBlueprint.plan} <ArrowUpRight size={15} />
                      </Link>
                      <Link
                        to="/pricing"
                        className="btn btn-ghost-light"
                        style={{ padding: '10px 16px', fontSize: '0.86rem' }}
                      >
                        View Pricing
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 01 / Services Overview (Clean 3-Column Agency Grid) */}
      <section className="section section-paper">
        <div className="container">
          <div className="section-header-split">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <Reveal>
                <span className="eyebrow eyebrow-light">{t.sections.servicesEyebrow}</span>
                <h2 className="display-lg" style={{ marginTop: 14 }}>
                  {t.sections.servicesTitle}
                </h2>
                <p className="section-desc">{t.sections.servicesDesc}</p>
              </Reveal>
            </div>
            <Link to="/services" className="btn btn-ghost-light">
              {t.sections.exploreServices} <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {serviceCards.map((service, idx) => {
              const Icon = service.icon;
              return (
                <Reveal key={service.id} delay={idx * 0.06}>
                  <article className="card-light service-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                      <div className={`service-icon-box service-icon-${service.accent}`} style={{ marginBottom: 0 }}>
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
                        to={`/quote?plan=${encodeURIComponent(service.plan)}`}
                        className="btn btn-ghost-light"
                        style={{ padding: '10px 18px', fontSize: '0.86rem' }}
                      >
                        {t.sections.getQuote} <ArrowUpRight size={15} />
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
      <section className="section section-dark">
        <div className="container">
          <div className="section-header-split">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <Reveal>
                <span className="eyebrow eyebrow-dark">{t.sections.liveEyebrow}</span>
                <h2 className="display-lg" style={{ marginTop: 14, color: '#ffffff' }}>
                  {t.sections.liveTitlePrefix}
                  <span className="text-gradient">{t.sections.liveTitleAccent}</span>
                </h2>
                <p className="section-desc" style={{ color: 'var(--text-on-dark-muted)' }}>
                  {t.sections.liveDesc}
                </p>
              </Reveal>
            </div>
            <Link to="/quote" className="btn btn-primary">
              {t.sections.buildLikeThis} <ArrowUpRight size={16} />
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
                <span className="eyebrow eyebrow-light">{t.sections.workEyebrow}</span>
                <h2 className="display-lg" style={{ marginTop: 14 }}>
                  {t.sections.workTitle}
                </h2>
                <p className="section-desc">{t.sections.workDesc}</p>
              </Reveal>
            </div>
            <Link to="/work" className="btn btn-ghost-light">
              {t.sections.viewAllWork} <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-2 mobile-carousel">
            {CASE_STUDIES.map((study, idx) => (
              <Reveal key={study.slug} delay={idx * 0.05}>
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
                      {t.sections.readCaseStudy} <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 04 / How We Work (Clean 4-Column Grid) */}
      <section className="section">
        <div className="container">
          <div className="section-header-split">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <Reveal>
                <span className="eyebrow eyebrow-light">{t.sections.processEyebrow}</span>
                <h2 className="display-lg" style={{ marginTop: 14 }}>
                  {t.sections.processTitle}
                </h2>
                <p className="section-desc">{t.sections.processDesc}</p>
              </Reveal>
            </div>
            <Link to="/process" className="btn btn-ghost-light">
              {t.sections.exploreProcess} <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-4">
            {t.processSteps.map((item, idx) => (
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
                <span className="eyebrow eyebrow-light">{t.sections.pricingEyebrow}</span>
                <h2 className="display-lg" style={{ marginTop: 14 }}>
                  {t.sections.pricingTitle}
                </h2>
                <p className="section-desc">{t.sections.pricingDesc}</p>
              </Reveal>
            </div>
            <Link to="/pricing" className="btn btn-ghost-light">
              {t.sections.viewAllPricing} <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {t.carePlans.map((plan, idx) => (
              <Reveal key={plan.id} delay={idx * 0.06}>
                <div className={`card-light pricing-card ${plan.badge ? 'is-featured' : ''}`}>
                  {plan.badge && <span className="pricing-badge">{plan.badge}</span>}
                  <h3 style={{ fontSize: '1.3rem' }}>{plan.title}</h3>
                  <div className="pricing-price">{plan.annualPrice}</div>
                  <div className="pricing-sub">
                    {plan.monthlyEquivalent} · {t.sections.billedAnnually}
                  </div>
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
                    <Link to={`/quote?plan=${encodeURIComponent(plan.planParam)}`} className="btn btn-primary">
                      {t.sections.choosePlan} {plan.title}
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
                <span className="eyebrow eyebrow-light">{t.sections.leadershipEyebrow}</span>
                <h2 className="display-lg" style={{ marginTop: 14 }}>
                  {t.sections.leadershipTitle}
                </h2>
                <p className="section-desc">{t.sections.leadershipDesc}</p>
              </Reveal>
            </div>
            <Link to="/about" className="btn btn-ghost-light">
              {t.sections.aboutUs} <ArrowRight size={16} />
            </Link>
          </div>

          <LeadershipSection />

          <div className="grid-3 mobile-carousel" style={{ marginTop: 32 }}>
            {TESTIMONIALS.map((item, idx) => (
              <Reveal key={item.author} delay={idx * 0.06}>
                <div className="card-light testimonial-card">
                  <Quote size={24} style={{ color: 'var(--accent-signal)', marginBottom: 14 }} />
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
    </div>
  );
}
