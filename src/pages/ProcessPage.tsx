import { Check } from 'lucide-react';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { CtaBanner } from '../components/CtaBanner';
import { PROCESS_STEPS } from '../data/site';
import { usePageSeo } from '../utils/seo';

export function ProcessPage() {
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
              <span className="eyebrow eyebrow-dark">Our Process</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                Good digital work starts <span className="text-gradient">before the code.</span>
              </h1>
              <p className="page-hero-lead">
                Most digital projects fail because requirements were rushed. Our four-stage workflow ensures we align on
                the problem, scope, and architecture before writing a single line of production code.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2">
            {PROCESS_STEPS.map((item, idx) => (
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

      <CtaBanner
        title="Ready to start Step 01?"
        description="Send us a quick overview of your idea or business workflow and we will schedule a discovery chat."
      />
    </>
  );
}
