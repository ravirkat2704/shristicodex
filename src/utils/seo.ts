import { useEffect } from 'react';
import { SITE } from '../data/site';

interface SeoProps {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  ogImage?: string;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageSeo({ title, description, path = '/', noIndex = false, ogImage }: SeoProps) {
  useEffect(() => {
    const fullTitle = title.includes(SITE.brandName) ? title : `${title} | ${SITE.brandName}`;
    document.title = fullTitle;

    const origin = typeof window !== 'undefined' ? window.location.origin : SITE.domain;
    const canonicalUrl = `${origin}${path}`;
    const imageUrl = ogImage ? `${origin}${ogImage}` : `${origin}${SITE.ogDefault}`;

    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', imageUrl);

    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', imageUrl);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [title, description, path, noIndex, ogImage]);
}
