import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { WhatsAppIcon } from './BrandIcons';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/whatsapp';

export function MobileBottomBar() {
  const { pathname } = useLocation();
  const { t } = useApp();
  const hideOnRoutes = ['/quote', '/contact'];

  if (hideOnRoutes.includes(pathname)) {
    return null;
  }

  return (
    <div className="mobile-bottom-bar" role="region" aria-label="Quick contact actions">
      <a
        href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE)}
        target="_blank"
        rel="noopener noreferrer"
        className="mobile-bar-btn mobile-bar-wa"
      >
        <WhatsAppIcon size={18} />
        <span>{t.nav.whatsapp}</span>
      </a>
      <Link to="/quote" className="mobile-bar-btn mobile-bar-quote">
        <span>{t.nav.startProject}</span>
        <ArrowUpRight size={18} />
      </Link>
    </div>
  );
}
