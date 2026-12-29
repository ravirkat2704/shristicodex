import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ExternalLink, Monitor, Smartphone, Sparkles, ArrowUpRight } from 'lucide-react';
import { WhatsAppIcon } from './BrandIcons';
import { LIVE_SHOWCASE_SITES, type LiveShowcaseSite } from '../data/portfolio';
import { usePublicData } from '../context/PublicDataContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { Reveal } from './MotionPrimitives';

const DESKTOP_VIEWPORT_WIDTH = 1280;

function parseJsonList(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function LiveShowcase() {
  const { loadedFromDb, sites: dbSites } = usePublicData();
  const showcaseSites: (LiveShowcaseSite & { features?: string[] })[] =
    loadedFromDb
      ? dbSites.map((s, idx) => {
          const fallback = LIVE_SHOWCASE_SITES.find((f) => f.id === s.slug);
          const highlights = parseJsonList(s.highlights_json);
          const features = parseJsonList(s.features_json || '[]');
          return {
            id: s.slug,
            title: s.title,
            category: s.category,
            url: s.live_url,
            mobilePreviewImage: fallback?.mobilePreviewImage || '/images/work/aurelle-cafe-mobile.jpg',
            tagline: s.tagline,
            highlights,
            features: features.length > 0 ? features : highlights,
            accent: fallback?.accent || (['cyan', 'violet', 'blue'] as const)[idx % 3],
            whatsappText:
              fallback?.whatsappText ||
              `Hi ShristiCodex, I saw the ${s.title} live website demo and want something similar.`,
          };
        })
      : LIVE_SHOWCASE_SITES;

  const [activeId, setActiveId] = useState(showcaseSites[0]?.id || '');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [isNarrowScreen, setIsNarrowScreen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(1180);

  const activeSite = showcaseSites.find((s) => s.id === activeId) ?? showcaseSites[0];

  useEffect(() => {
    const onResize = () => setIsNarrowScreen(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setStageWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    setStageWidth(el.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, [isNarrowScreen]);

  function handleSelectSite(id: string) {
    if (id !== activeId) {
      setIframeLoaded(false);
      setActiveId(id);
    }
  }

  const desktopScale = viewport === 'desktop' ? Math.min(1, stageWidth / DESKTOP_VIEWPORT_WIDTH) : 1;
  const desktopStageHeight =
    viewport === 'desktop' ? Math.max(300, Math.min(560, Math.round(760 * desktopScale))) : 520;

  if (!activeSite) {
    return (
      <div className="card-dark" style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>
        Live showcase demos are currently being updated.
      </div>
    );
  }

  return (
    <div className="live-showcase-wrap">
      <div className="live-showcase-controls">
        <div className="live-site-tabs" role="tablist" aria-label="Live website demos">
          {showcaseSites.map((site) => {
            const isActive = site.id === activeId;
            return (
              <button
                key={site.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`live-site-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => handleSelectSite(site.id)}
              >
                <span className="live-site-tab-name">{site.title}</span>
                <span className="live-site-tab-cat">{site.category}</span>
              </button>
            );
          })}
        </div>

        {!isNarrowScreen && (
          <div className="viewport-toggle" role="group" aria-label="Preview viewport size">
            <button
              type="button"
              className={`viewport-btn ${viewport === 'desktop' ? 'is-active' : ''}`}
              onClick={() => setViewport('desktop')}
              aria-label="Desktop view"
            >
              <Monitor size={15} />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              className={`viewport-btn ${viewport === 'mobile' ? 'is-active' : ''}`}
              onClick={() => setViewport('mobile')}
              aria-label="Mobile view"
            >
              <Smartphone size={15} />
              <span>Mobile</span>
            </button>
          </div>
        )}
      </div>

      <Reveal>
        <div className="live-browser-shell">
          <div className="browser-chrome">
            <div className="browser-dots" aria-hidden="true">
              <span className="dot-red" />
              <span className="dot-yellow" />
              <span className="dot-green" />
            </div>
            <div className="browser-url" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="live-dot" style={{ width: 6, height: 6, flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{activeSite.url}</span>
            </div>
            <a
              href={activeSite.url}
              target="_blank"
              rel="noopener noreferrer"
              className="live-open-link"
              aria-label={`Open ${activeSite.title} in new tab`}
            >
              <span>Open Live</span>
              <ExternalLink size={13} />
            </a>
          </div>

          {isNarrowScreen ? (
            <div className="live-mobile-preview-stage">
              <a
                href={activeSite.url}
                target="_blank"
                rel="noopener noreferrer"
                className="live-mobile-preview-link"
                aria-label={`Open ${activeSite.title} live website`}
              >
                <img
                  src={activeSite.mobilePreviewImage}
                  alt={`${activeSite.title} mobile website preview`}
                  className="live-mobile-preview-img"
                  loading="lazy"
                />
                <span className="live-mobile-overlay-cta">
                  <span>Tap to Open Interactive Site</span>
                  <ExternalLink size={15} />
                </span>
              </a>
            </div>
          ) : (
            <div
              ref={stageRef}
              className={`live-iframe-stage ${viewport === 'mobile' ? 'is-mobile' : 'is-desktop'}`}
              style={{ height: desktopStageHeight }}
            >
              {!iframeLoaded && (
                <div className="live-iframe-loader" aria-hidden="true">
                  <span className="live-dot" />
                  <span>Loading live preview of {activeSite.title}...</span>
                </div>
              )}

              {viewport === 'desktop' ? (
                <div
                  style={{
                    width: DESKTOP_VIEWPORT_WIDTH,
                    height: Math.round(desktopStageHeight / desktopScale),
                    transform: `scale(${desktopScale})`,
                    transformOrigin: 'top left',
                    flexShrink: 0,
                  }}
                >
                  <iframe
                    key={`${activeSite.url}-desktop`}
                    src={activeSite.url}
                    title={`${activeSite.title} — Desktop Preview`}
                    className="live-iframe"
                    style={{ width: '100%', height: '100%' }}
                    loading="lazy"
                    onLoad={() => setIframeLoaded(true)}
                  />
                </div>
              ) : (
                <iframe
                  key={`${activeSite.url}-mobile`}
                  src={activeSite.url}
                  title={`${activeSite.title} — Mobile Preview`}
                  className="live-iframe"
                  loading="lazy"
                  onLoad={() => setIframeLoaded(true)}
                />
              )}
            </div>
          )}

          <div className="live-showcase-footer">
            <div className="live-showcase-info">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <span className="eyebrow eyebrow-dark" style={{ padding: '4px 10px', fontSize: '0.72rem' }}>
                  <Sparkles size={12} /> Built by ShristiCodex
                </span>
                <strong style={{ color: '#ffffff', fontSize: '1.05rem', fontFamily: 'var(--font-display)' }}>
                  {activeSite.title}
                </strong>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: 6 }}>{activeSite.tagline}</p>
              {((activeSite as { features?: string[] }).features || activeSite.highlights).length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: '#38bdf8',
                      marginBottom: 8,
                    }}
                  >
                    {activeSite.title} — Key Features &amp; Advantages
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                      gap: '6px 14px',
                    }}
                  >
                    {((activeSite as { features?: string[] }).features || activeSite.highlights).map(
                      (feat) => (
                        <div
                          key={feat}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 6,
                            fontSize: '0.82rem',
                            color: '#cbd5e1',
                          }}
                        >
                          <Check size={14} style={{ color: '#22d3ee', flexShrink: 0, marginTop: 3 }} />
                          <span>{feat}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="live-showcase-actions">
              <Link
                to={`/quote?plan=${encodeURIComponent(`Similar to ${activeSite.title}`)}`}
                className="btn btn-primary"
                style={{ padding: '10px 18px', fontSize: '0.86rem' }}
              >
                Build One Like This <ArrowUpRight size={15} />
              </Link>
              <a
                href={buildWhatsAppUrl(activeSite.whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
                style={{ padding: '10px 18px', fontSize: '0.86rem' }}
              >
                <WhatsAppIcon size={15} /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
