import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Compass, ShieldCheck, Wrench } from 'lucide-react';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { LeadershipSection } from '../components/LeadershipSection';
import { CtaBanner } from '../components/CtaBanner';
import { SITE } from '../data/site';
import { useApp } from '../context/AppContext';
import { usePageSeo } from '../utils/seo';

const PILLAR_ICONS = [Compass, ShieldCheck, Wrench];

export function AboutPage() {
  const { t } = useApp();

  usePageSeo({
    title: 'About ShristiCodex — Practical Digital Solutions',
    description:
      'Practical digital work with a clear process. Learn about ShristiCodex’s engineering-first approach to business websites, web apps, and e-commerce.',
    path: '/about',
  });

  return (
    <>
      <section className="section-dark page-hero tech-grid">
        <AmbientAurora variant="hero" />
        <div className="container">
          <div className="page-hero-inner">
            <Reveal>
              <span className="eyebrow eyebrow-dark">{t.pages.about.eyebrow}</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                {t.pages.about.titlePrefix}
                <span className="text-gradient">{t.pages.about.titleAccent}</span>
              </h1>
              <p className="page-hero-lead">{t.pages.about.lead}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-3">
            {t.pages.about.pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx] ?? Compass;
              return (
                <Reveal key={pillar.title} delay={idx * 0.08}>
                  <div className="card-light" style={{ padding: 28, height: '100%' }}>
                    <div className="service-icon-box service-icon-blue">
                      <Icon size={23} />
                    </div>
                    <h2 style={{ fontSize: '1.3rem', marginBottom: 10 }}>{pillar.title}</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem' }}>{pillar.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.12}>
            <div
              className="card-light"
              style={{
                marginTop: 32,
                padding: '32px',
                background: 'var(--bg-paper)',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <h2 className="display-md">{t.pages.about.whyTitle}</h2>
              <p style={{ color: 'var(--text-muted)', maxWidth: 780 }}>{t.pages.about.whyBody}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 4 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                  <CheckCircle2 size={17} color="#4ade80" /> {SITE.businessHours}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: 'var(--text-muted)' }}>
                  {SITE.availabilityNote}
                </span>
              </div>
              <div style={{ marginTop: 8 }}>
                <Link to="/quote" className="btn btn-primary">
                  {t.pages.about.startConversation} <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section-paper tech-grid-light">
        <div className="container">
          <div className="section-header">
            <Reveal>
              <span className="eyebrow eyebrow-light">{t.pages.about.teamEyebrow}</span>
              <h2 className="display-lg" style={{ marginTop: 14 }}>
                {t.pages.about.teamTitle}
              </h2>
              <p className="section-desc">{t.pages.about.teamDesc}</p>
            </Reveal>
          </div>
          <LeadershipSection />
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
