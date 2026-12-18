import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { SITE } from '../data/site';
import { useApp } from '../context/AppContext';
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
  const { t } = useApp();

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
              background: 'var(--bg-card)',
              border: '1px solid var(--line-light)',
              borderRadius: 'var(--radius-lg)',
              padding: '44px 28px',
            }}
          >
            <CheckCircle2 size={48} color="#4ade80" style={{ margin: '0 auto 18px' }} />
            <h1 className="display-lg" style={{ color: 'var(--text-primary)' }}>
              {t.pages.thankYou.title}
              {state.name ? `, ${state.name}` : ''}!
            </h1>
            <p style={{ color: 'var(--text-muted)', marginTop: 14, fontSize: '1.05rem' }}>
              {state.formType === 'contact' ? t.pages.thankYou.bodyContact : t.pages.thankYou.bodyQuote} (
              {SITE.businessHours}).
            </p>

            <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                <WhatsAppIcon size={17} /> {t.pages.thankYou.sendWhatsapp}
              </a>
              <Link to="/" className="btn btn-ghost-light">
                <ArrowLeft size={16} /> {t.pages.thankYou.backHome}
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
