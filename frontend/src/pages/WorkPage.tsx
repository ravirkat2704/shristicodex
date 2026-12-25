import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { BrowserMockup } from '../components/BrowserMockup';
import { LiveShowcase } from '../components/LiveShowcase';
import { CtaBanner } from '../components/CtaBanner';
import { CASE_STUDIES, PORTFOLIO_CATEGORIES, type PortfolioCategory } from '../data/portfolio';
import { useApp } from '../context/AppContext';
import { usePageSeo } from '../utils/seo';

export function WorkPage() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | PortfolioCategory>('All');
  const { t } = useApp();

  usePageSeo({
    title: 'Selected Work & Case Studies',
    description:
      'Explore websites, booking platforms, e-commerce stores, and business management systems designed and built by ShristiCodex.',
    path: '/work',
  });

  const filtered =
    selectedCategory === 'All'
      ? CASE_STUDIES
      : CASE_STUDIES.filter((item) => item.category === selectedCategory);

  return (
    <>
      <section className="section-dark page-hero tech-grid">
        <AmbientAurora variant="hero" />
        <div className="container">
          <div className="page-hero-inner">
            <Reveal>
              <span className="eyebrow eyebrow-dark">{t.pages.work.eyebrow}</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                {t.pages.work.titlePrefix}
                <span className="text-gradient">{t.pages.work.titleAccent}</span>
              </h1>
              <p className="page-hero-lead">{t.pages.work.lead}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section-dark tech-grid">
        <div className="container">
          <div className="section-header">
            <Reveal>
              <span className="eyebrow eyebrow-dark">{t.sections.liveEyebrow}</span>
              <h2 className="display-lg" style={{ marginTop: 14, color: '#ffffff' }}>
                {t.pages.work.liveTitle}
              </h2>
              <p className="section-desc" style={{ color: 'var(--text-on-dark-muted)' }}>
                {t.pages.work.liveDesc}
              </p>
            </Reveal>
          </div>
          <LiveShowcase />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <Reveal>
              <span className="eyebrow eyebrow-light">{t.pages.work.caseStudiesEyebrow}</span>
              <h2 className="display-lg" style={{ marginTop: 14 }}>
                {t.pages.work.caseStudiesTitle}
              </h2>
            </Reveal>
          </div>
          <div className="filter-bar" role="tablist" aria-label="Filter projects by category">
            {PORTFOLIO_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`filter-pill ${selectedCategory === category ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="grid-2">
            {filtered.map((study, idx) => (
              <Reveal key={study.slug} delay={idx * 0.06}>
                <article className="card-light portfolio-card">
                  <BrowserMockup
                    src={study.heroImage}
                    alt={`${study.title} screenshot`}
                    urlLabel={`shristicodex.in/work/${study.slug}`}
                  />
                  <div className="portfolio-card-body">
                    <div className="portfolio-meta">
                      <span className="category-badge">{study.category}</span>
                      <span className="timeline-tag">{study.timeline}</span>
                    </div>
                    <h2 className="portfolio-title">{study.title}</h2>
                    <p className="portfolio-tagline">{study.summary}</p>
                    <div className="stack-row">
                      {study.stack.map((tech) => (
                        <span key={tech} className="stack-tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                    <Link to={`/work/${study.slug}`} className="portfolio-link">
                      {t.pages.work.exploreCaseStudy} <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Merged Development Process Section */}
      <section id="process" className="section section-paper tech-grid-light">
        <div className="container">
          <div className="section-header">
            <Reveal>
              <span className="eyebrow eyebrow-light">{t.pages.process.eyebrow}</span>
              <h2 className="display-lg" style={{ marginTop: 14 }}>
                {t.pages.process.titlePrefix}
                <span className="text-gradient">{t.pages.process.titleAccent}</span>
              </h2>
              <p className="section-desc">{t.pages.process.lead}</p>
            </Reveal>
          </div>
          <div className="grid-2">
            {t.processSteps.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.08}>
                <article className="card-light process-step-card" style={{ padding: 32 }}>
                  <div className="step-number">{item.step}</div>
                  <div className="step-subtitle">{item.subtitle}</div>
                  <h3 className="display-md" style={{ marginBottom: 12 }}>
                    {item.title}
                  </h3>
                  <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>{item.description}</p>
                  <ul className="check-list" style={{ marginTop: 'auto' }}>
                    {item.deliverables.map((del) => (
                      <li key={del}>
                        <Check size={16} />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner title={t.pages.work.ctaTitle} description={t.pages.work.ctaDesc} />
    </>
  );
}
