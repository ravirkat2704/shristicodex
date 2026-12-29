import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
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
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    trackPageView(pathname);
  }, [pathname]);

  return (
    <div className={`app-shell ${!isFormPage ? 'has-mobile-bar' : ''}`}>
      <motion.div className="scroll-progress-bar" style={{ scaleX }} aria-hidden="true" />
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
