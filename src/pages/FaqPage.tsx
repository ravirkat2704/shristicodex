import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { CtaBanner } from '../components/CtaBanner';
import { FAQ_ITEMS } from '../data/faq';
import { usePageSeo } from '../utils/seo';

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  usePageSeo({
    title: 'Frequently Asked Questions',
    description:
      'Answers to common questions about ShristiCodex project pricing, timelines, domain ownership, e-commerce, and Annual Website Care.',
    path: '/faq',
  });

  return (
    <>
      <section className="section-dark page-hero tech-grid">
        <AmbientAurora variant="hero" />
        <div className="container">
          <div className="page-hero-inner">
            <Reveal>
              <span className="eyebrow eyebrow-dark">FAQs</span>
              <h1 className="display-xl" style={{ marginTop: 18, color: '#ffffff' }}>
                Clear answers before we <span className="text-gradient">start building.</span>
              </h1>
              <p className="page-hero-lead">
                Everything you need to know about our scope-first pricing, timelines, domain &amp; code ownership, and
                annual website care.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="faq-list">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      size={20}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.22s ease',
                        color: 'var(--accent-blue-deep)',
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div className="faq-answer">
                      <span
                        style={{
                          display: 'inline-block',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          color: 'var(--accent-blue-deep)',
                          marginBottom: 6,
                        }}
                      >
                        {item.category}
                      </span>
                      <p>{item.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Still have a specific question?"
        description="Message us on WhatsApp or send a quick enquiry—we are happy to clarify anything."
      />
    </>
  );
}
