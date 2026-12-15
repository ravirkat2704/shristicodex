import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Compass, ShieldCheck, Wrench } from 'lucide-react';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { LeadershipSection } from '../components/LeadershipSection';
import { CtaBanner } from '../components/CtaBanner';
import { SITE } from '../data/site';
import { usePageSeo } from '../utils/seo';

const PILLARS = [
  {
    icon: Compass,
    title: 'Clear Requirements First',
    desc: 'We ask the practical questions upfront—who your users are, how enquiries or orders flow, and what your team actually needs to manage.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest Feasibility Checks',
    desc: 'If an off-the-shelf tool or simpler workflow solves your problem faster and cheaper than custom code, we will tell you honestly.',
  },
  {
    icon: Wrench,
    title: 'Clean, Maintainable Handover',
    desc: 'Your domain, hosting, and codebase stay in your control. We document everything cleanly and walk your team through how to use it.',
  },
];

export function AboutPage() {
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
              <span className="eyebrow eyebrow-dark">About {SITE.brandName}</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                Practical digital work with a <span className="text-gradient">clear process.</span>
              </h1>
              <p className="page-hero-lead">
                We partner with growing businesses across India to turn scattered ideas and manual bottlenecks into
                fast, reliable websites and web applications.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-3">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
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
              <h2 className="display-md">Why businesses work with us</h2>
              <p style={{ color: 'var(--text-muted)', maxWidth: 780 }}>
                Many business owners come to us after struggling with slow templates, unresponsive freelancers, or
                unclear agency retainers. At {SITE.brandName}, you speak directly with the people designing and
                engineering your product—with clear milestones, mobile-first craftsmanship, and direct WhatsApp &amp;
                email communication.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 4 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                  <CheckCircle2 size={17} color="#16a34a" /> {SITE.businessHours}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: 'var(--text-muted)' }}>
                  {SITE.availabilityNote}
                </span>
              </div>
              <div style={{ marginTop: 8 }}>
                <Link to="/quote" className="btn btn-primary">
                  Start a Conversation <ArrowUpRight size={16} />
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
              <span className="eyebrow eyebrow-light">Leadership Team</span>
              <h2 className="display-lg" style={{ marginTop: 14 }}>
                Speak directly with the founders.
              </h2>
              <p className="section-desc">
                No account managers or middlemen—work directly with our leadership from discovery to launch.
              </p>
            </Reveal>
          </div>
          <LeadershipSection />
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
