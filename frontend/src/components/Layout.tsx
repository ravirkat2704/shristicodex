import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileBottomBar } from './MobileBottomBar';
import { BackToTop } from './BackToTop';
import { FestivalOverlay } from './FestivalOverlay';
import { ReviewsSection } from './ReviewsSection';
import { trackPageView } from '../utils/analytics';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isFormPage = pathname === '/quote' || pathname === '/contact';
  const showReviews = pathname !== '/thank-you';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    trackPageView(pathname);
  }, [pathname]);

  return (
    <div className={`app-shell ${!isFormPage ? 'has-mobile-bar' : ''}`}>
      <FestivalOverlay />
      <Navbar />
      <main className="main-content">
        {children}
        {showReviews && <ReviewsSection />}
      </main>
      <Footer />
      <BackToTop />
      <MobileBottomBar />
    </div>
  );
}
