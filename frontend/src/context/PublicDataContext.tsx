import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export interface PublicPackage {
  id: number;
  kind: 'project' | 'care';
  slug: string;
  title: string;
  price_label: string;
  subtitle: string;
  badge: string;
  description: string;
  features_json: string;
  plan_param: string;
  whatsapp_text: string;
}

export interface PublicSite {
  id: number;
  slug: string;
  title: string;
  category: string;
  live_url: string;
  tagline: string;
  highlights_json: string;
  features_json?: string;
}

export interface ActiveFestival {
  id: number;
  slug: string;
  name: string;
  start_date: string;
  end_date: string;
  banner_text: string;
  effect_type: string;
  accent_primary: string;
  accent_secondary: string;
}

export interface PublicReview {
  id: number;
  client_name: string;
  project_name: string;
  rating: number;
  message: string;
  created_at: string;
}

interface PublicDataContextValue {
  loadedFromDb: boolean;
  packages: PublicPackage[];
  sites: PublicSite[];
  activeFestival: ActiveFestival | null;
  reviews: PublicReview[];
  reviewStats: { average: number; total: number };
  refreshPublicData: () => Promise<void>;
}

const PublicDataContext = createContext<PublicDataContextValue | null>(null);

export function PublicDataProvider({ children }: { children: ReactNode }) {
  const [loadedFromDb, setLoadedFromDb] = useState(false);
  const [packages, setPackages] = useState<PublicPackage[]>([]);
  const [sites, setSites] = useState<PublicSite[]>([]);
  const [activeFestival, setActiveFestival] = useState<ActiveFestival | null>(null);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [reviewStats, setReviewStats] = useState({ average: 0, total: 0 });

  const refreshPublicData = useCallback(async () => {
    try {
      const res = await fetch('/api/public/config');
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        dbConfigured?: boolean;
        packages?: PublicPackage[];
        sites?: PublicSite[];
        activeFestival?: ActiveFestival | null;
        reviews?: PublicReview[];
        reviewStats?: { average: number; total: number };
      };
      if (!data.ok) return;
      if (data.dbConfigured) setLoadedFromDb(true);
      if (Array.isArray(data.packages)) setPackages(data.packages);
      if (Array.isArray(data.sites)) setSites(data.sites);
      setActiveFestival(data.activeFestival ?? null);
      if (Array.isArray(data.reviews)) setReviews(data.reviews);
      if (data.reviewStats) setReviewStats(data.reviewStats);
    } catch {
      // Fail silently and keep static defaults
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const root = document.documentElement;
    if (activeFestival?.effect_type && activeFestival.effect_type !== 'none') {
      root.setAttribute('data-festival', activeFestival.effect_type);
    } else {
      root.removeAttribute('data-festival');
    }
  }, [activeFestival]);

  return (
    <PublicDataContext.Provider
      value={{ loadedFromDb, packages, sites, activeFestival, reviews, reviewStats, refreshPublicData }}
    >
      {children}
    </PublicDataContext.Provider>
  );
}

export function usePublicData() {
  const ctx = useContext(PublicDataContext);
  if (!ctx) throw new Error('usePublicData must be used inside PublicDataProvider');
  return ctx;
}
