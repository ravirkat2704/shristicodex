import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { AmbientAurora } from '../components/MotionPrimitives';
import { usePageSeo } from '../utils/seo';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

export function NotFoundPage() {
  usePageSeo({
    title: 'Page Not Found (404)',
    description: 'The requested page could not be found on ShristiCodex.',
    path: '/404',
    noIndex: true,
  });

  return (
    <section
      className="section-dark hero-section tech-grid"
      style={{ minHeight: '70vh', display: 'flex', alignItems: 'center' }}
    >
      <AmbientAurora variant="hero" />
      <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
        <span className="eyebrow eyebrow-dark">404 Error</span>
        <h1 className="display-xl" style={{ color: '#ffffff', marginTop: 18 }}>
          Page not found.
        </h1>
        <p style={{ color: '#cbd5e1', marginTop: 14, maxWidth: 480, marginInline: 'auto' }}>
          The page you are looking for might have been moved or does not exist.
        </p>
        <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <a
            href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
          >
            <WhatsAppIcon size={16} /> Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
