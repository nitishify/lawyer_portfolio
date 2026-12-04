import { useEffect } from 'react';
import { SITE } from './config';

/* Per-page SEO: title, description, canonical, hreflang alternates,
   Open Graph and optional JSON-LD. Absolute URLs need SITE.siteUrl. */
function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
}
function setLink(rel, href, hreflang) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(sel);
  if (!href) { el?.remove(); return; }
  if (!el) { el = document.createElement('link'); el.rel = rel; if (hreflang) el.hreflang = hreflang; document.head.appendChild(el); }
  el.href = href;
}

export function useSeo({ title, description, path, altPaths, locale, type = 'website', jsonLd }) {
  useEffect(() => {
    const base = (SITE.siteUrl || '').replace(/\/+$/, '');
    const abs = (p) => (base ? base + p : '');
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:locale', locale);
    setMeta('property', 'og:locale:alternate', locale === 'hi_IN' ? 'en_IN' : 'hi_IN');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    if (base) {
      setMeta('property', 'og:url', abs(path));
      setMeta('property', 'og:image', abs('/img/og-image.jpg'));
    }
    setLink('canonical', abs(path));
    setLink('alternate', abs(altPaths.en), 'en');
    setLink('alternate', abs(altPaths.hi), 'hi');
    setLink('alternate', abs(altPaths.en), 'x-default');

    let script = document.getElementById('page-jsonld');
    if (jsonLd) {
      if (!script) { script = document.createElement('script'); script.type = 'application/ld+json'; script.id = 'page-jsonld'; document.head.appendChild(script); }
      script.textContent = JSON.stringify(jsonLd);
    } else script?.remove();
  }, [title, description, path, altPaths.en, altPaths.hi, locale, type, jsonLd]);
}
