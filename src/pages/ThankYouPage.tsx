import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { SITE } from '../data/site';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

interface ThankYouState {
  name?: string;
  formType?: 'quote' | 'contact';
  whatsappUrl?: string;
}

export function ThankYouPage() {
  const location = useLocation();
  const state = (location.state as ThankYouState | null) ?? {};
  const waUrl = state.whatsappUrl || buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE);

  usePageSeo({
    title: 'Thank You — Enquiry Received',
    description: 'Your enquiry has been received by ShristiCodex.',
    path: '/thank-you',
    noIndex: true,
  });

  return (
    <section className="section-dark hero-section tech-grid" style={{ minHeight: '72vh', display: 'flex', alignItems: 'center' }}>
      <AmbientAurora variant="hero" />
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <Reveal>
          <div
            style={{
              maxWidth: 640,
              margin: '0 auto',
              textAlign: 'center',
              background: 'rgba(18, 23, 34, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 'var(--radius-lg)',
              padding: '44px 28px',
              backdropFilter: 'blur(18px)',
            }}
          >
            <CheckCircle2 size={48} color="#c8ef57" style={{ margin: '0 auto 18px' }} />
            <h1 className="display-lg" style={{ color: '#ffffff' }}>
              Thank you{state.name ? `, ${state.name}` : ''}!
            </h1>
            <p style={{ color: '#cbd5e1', marginTop: 14, fontSize: '1.05rem' }}>
              We have received your {state.formType === 'contact' ? 'message' : 'project enquiry'} and will review it
              shortly during our business hours ({SITE.businessHours}).
            </p>

            <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                <WhatsAppIcon size={17} /> Send summary on WhatsApp too ↗
              </a>
              <Link to="/" className="btn btn-ghost-dark">
                <ArrowLeft size={16} /> Back to Home
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
