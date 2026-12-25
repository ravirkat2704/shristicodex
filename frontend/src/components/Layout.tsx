import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileBottomBar } from './MobileBottomBar';
import { BackToTop } from './BackToTop';
import { Snowfall } from './Snowfall';
import { trackPageView } from '../utils/analytics';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isFormPage = pathname === '/quote' || pathname === '/contact';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    trackPageView(pathname);
  }, [pathname]);

  return (
    <div className={`app-shell ${!isFormPage ? 'has-mobile-bar' : ''}`}>
      <Snowfall />
      <Navbar />
      <main className="main-content">{children}</main>
      <Footer />
      <BackToTop />
      <MobileBottomBar />
    </div>
  );
}
