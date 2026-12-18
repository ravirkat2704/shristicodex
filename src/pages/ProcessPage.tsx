import { Check } from 'lucide-react';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { CtaBanner } from '../components/CtaBanner';
import { useApp } from '../context/AppContext';
import { usePageSeo } from '../utils/seo';

export function ProcessPage() {
  const { t } = useApp();

  usePageSeo({
    title: 'Our Process — How We Plan, Design & Build',
    description:
      'Good digital work starts before the code. Learn how ShristiCodex takes projects from initial discovery to clean launch.',
    path: '/process',
  });

  return (
    <>
      <section className="section-dark page-hero tech-grid">
        <AmbientAurora variant="hero" />
        <div className="container">
          <div className="page-hero-inner">
            <Reveal>
              <span className="eyebrow eyebrow-dark">{t.pages.process.eyebrow}</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                {t.pages.process.titlePrefix}
                <span className="text-gradient">{t.pages.process.titleAccent}</span>
              </h1>
              <p className="page-hero-lead">{t.pages.process.lead}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2">
            {t.processSteps.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.08}>
                <article className="card-light process-step-card" style={{ padding: 32 }}>
                  <div className="step-number">{item.step}</div>
                  <div className="step-subtitle">{item.subtitle}</div>
                  <h2 className="display-md" style={{ marginBottom: 12 }}>
                    {item.title}
                  </h2>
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

      <CtaBanner title={t.pages.process.ctaTitle} description={t.pages.process.ctaDesc} />
    </>
  );
}
