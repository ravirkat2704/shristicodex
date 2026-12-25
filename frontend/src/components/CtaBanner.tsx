import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { WhatsAppIcon } from './BrandIcons';
import { AmbientAurora, Reveal } from './MotionPrimitives';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

interface CtaBannerProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  whatsappText?: string;
}

export function CtaBanner({ eyebrow, title, description, whatsappText = DEFAULT_WHATSAPP_MESSAGE }: CtaBannerProps) {
  const { t } = useApp();

  return (
    <section className="section">
      <div className="container">
        <Reveal>
          <div className="cta-banner tech-grid">
            <AmbientAurora variant="cta" />
            <div className="cta-banner-content">
              <span className="eyebrow eyebrow-dark">{eyebrow ?? t.ctaBanner.eyebrow}</span>
              <h2 className="display-lg" style={{ color: '#ffffff', marginTop: 16 }}>
                {title ?? t.ctaBanner.title}
              </h2>
              <p className="cta-banner-desc">{description ?? t.ctaBanner.description}</p>
              <div className="cta-banner-actions">
                <Link to="/quote" className="btn btn-primary">
                  {t.nav.startProject} <ArrowUpRight size={17} />
                </Link>
                <a
                  href={buildWhatsAppUrl(whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  <WhatsAppIcon size={17} /> {t.nav.chatOnWhatsapp}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
