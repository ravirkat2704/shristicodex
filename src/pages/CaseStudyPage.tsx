import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { BrowserMockup } from '../components/BrowserMockup';
import { CtaBanner } from '../components/CtaBanner';
import { CASE_STUDIES } from '../data/portfolio';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { NotFoundPage } from './NotFoundPage';

export function CaseStudyPage() {
  const { slug } = useParams<{ slug: string }>();
  const study = CASE_STUDIES.find((item) => item.slug === slug);
  const [activeIndex, setActiveIndex] = useState(0);

  usePageSeo({
    title: study ? `${study.title} — Case Study` : 'Case Study Not Found',
    description: study ? study.summary : 'Case study details on ShristiCodex.',
    path: study ? `/work/${study.slug}` : '/work',
    noIndex: !study,
    ogImage: study?.heroImage,
  });

  if (!study) {
    return <NotFoundPage />;
  }

  const activeScreen = study.gallery[activeIndex] ?? study.gallery[0];
  const waMessage = `Hi ShristiCodex, I saw your "${study.title}" case study and would like to discuss a similar project.`;

  return (
    <>
      <section className="section-dark page-hero tech-grid">
        <AmbientAurora variant="hero" />
        <div className="container">
          <Reveal>
            <Link
              to="/work"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                color: '#cbd5e1',
                fontSize: '0.9rem',
                marginBottom: 24,
              }}
            >
              <ArrowLeft size={16} /> Back to Selected Work
            </Link>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <span className="eyebrow eyebrow-dark">{study.category}</span>
              <span className="footer-pill">{study.clientType}</span>
              <span className="footer-pill">Timeline: {study.timeline}</span>
            </div>
            <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
              {study.title}
            </h1>
            <p className="page-hero-lead">{study.summary}</p>

            <div className="case-study-outcomes">
              {study.outcomes.map((out) => (
                <div key={out.label} className="outcome-box">
                  <div className="outcome-val">{out.value}</div>
                  <div className="outcome-label">{out.label}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Interactive Screen Switcher */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div className="case-study-gallery-tabs" role="tablist" aria-label="Project screens">
              {study.gallery.map((screen, idx) => (
                <button
                  key={screen.label}
                  type="button"
                  role="tab"
                  aria-selected={activeIndex === idx}
                  className={`filter-pill ${activeIndex === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  {screen.label}
                </button>
              ))}
            </div>

            <BrowserMockup
              src={activeScreen.src}
              alt={`${study.title} — ${activeScreen.label}`}
              urlLabel={`shristicodex.in/work/${study.slug}/${activeScreen.label.toLowerCase().replace(/\s+/g, '-')}`}
              aspect="16/9"
            />
            <p style={{ marginTop: 14, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              <strong>{activeScreen.label}:</strong> {activeScreen.caption}
            </p>
          </Reveal>

          <div className="grid-2" style={{ marginTop: 48 }}>
            <Reveal>
              <div className="card-light" style={{ padding: 28, height: '100%' }}>
                <h2 className="display-md" style={{ marginBottom: 12 }}>
                  The Challenge
                </h2>
                <p style={{ color: 'var(--text-muted)' }}>{study.challenge}</p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="card-light" style={{ padding: 28, height: '100%' }}>
                <h2 className="display-md" style={{ marginBottom: 12 }}>
                  The Solution
                </h2>
                <p style={{ color: 'var(--text-muted)' }}>{study.solution}</p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div className="card-light" style={{ padding: 28, marginTop: 24 }}>
              <h2 className="display-md" style={{ marginBottom: 16 }}>
                Key Capabilities Delivered
              </h2>
              <ul className="check-list">
                {study.highlights.map((item) => (
                  <li key={item}>
                    <Check size={17} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link to="/quote" className="btn btn-primary">
                  Request a Similar Build <ArrowUpRight size={16} />
                </Link>
                <a
                  href={buildWhatsAppUrl(waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  <WhatsAppIcon size={16} /> Discuss on WhatsApp
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBanner whatsappText={waMessage} />
    </>
  );
}
