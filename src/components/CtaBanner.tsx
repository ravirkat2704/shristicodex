import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { WhatsAppIcon } from './BrandIcons';
import { AmbientAurora, Reveal } from './MotionPrimitives';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

interface CtaBannerProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  whatsappText?: string;
}

export function CtaBanner({
  eyebrow = 'Ready when you are',
  title = 'Have an idea or a workflow bottleneck?',
  description = 'Share what you are trying to build. We will respond with clear questions, an honest feasibility check, and a structured plan.',
  whatsappText = DEFAULT_WHATSAPP_MESSAGE,
}: CtaBannerProps) {
  return (
    <section className="section">
      <div className="container">
        <Reveal>
          <div className="cta-banner tech-grid">
            <AmbientAurora variant="cta" />
            <div className="cta-banner-content">
              <span className="eyebrow eyebrow-dark">{eyebrow}</span>
              <h2 className="display-lg" style={{ color: '#ffffff', marginTop: 16 }}>
                {title}
              </h2>
              <p className="cta-banner-desc">{description}</p>
              <div className="cta-banner-actions">
                <Link to="/quote" className="btn btn-primary">
                  Start a Project <ArrowUpRight size={17} />
                </Link>
                <a
                  href={buildWhatsAppUrl(whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  <WhatsAppIcon size={17} /> Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
