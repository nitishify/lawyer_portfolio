import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { SITE } from './src/config.js';
import { THEMES, THEME_KEY } from './src/themes.js';

/* Emits robots.txt on every build, and sitemap.xml (with hreflang pairs
   for English and Hindi) once SITE.siteUrl is set in src/config.js. */
function seoFiles() {
  return {
    name: 'seo-files',
    apply: 'build',
    generateBundle() {
      const base = (SITE.siteUrl || '').replace(/\/+$/, '');
      const articles = JSON.parse(readFileSync(new URL('./src/content/articles.json', import.meta.url), 'utf8'));
      const robots = ['User-agent: *', 'Allow: /', ...(base ? ['', `Sitemap: ${base}/sitemap.xml`] : [])].join('\n') + '\n';
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
      if (!base) return;

      const pages = [
        { en: '/', hi: '/hi/', lastmod: null },
        ...articles.map((a) => ({ en: `/resources/${a.slug}`, hi: `/hi/resources/${a.slug}`, lastmod: a.date }))
      ];
      const entry = (loc, p) => [
        '  <url>',
        `    <loc>${base}${loc}</loc>`,
        ...(p.lastmod ? [`    <lastmod>${p.lastmod}</lastmod>`] : []),
        `    <xhtml:link rel="alternate" hreflang="en-IN" href="${base}${p.en}"/>`,
        `    <xhtml:link rel="alternate" hreflang="hi-IN" href="${base}${p.hi}"/>`,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${base}${p.en}"/>`,
        '  </url>'
      ].join('\n');
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
        ...pages.flatMap((p) => [entry(p.en, p), entry(p.hi, p)]),
        '</urlset>',
        ''
      ].join('\n');
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml });
    }
  };
}

/* Writes the colour-theme start-up script into index.html: it applies
   SITE.theme or the visitor's own choice (theme picker or ?theme=…, kept in localStorage) before the first
   paint, and sets the mobile browser bar colour to match. */
function themeBoot() {
  return {
    name: 'theme-boot',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const fallback = THEMES[SITE.theme] ? SITE.theme : 'burgundy';
        const script = `(function(){var T=${JSON.stringify(THEMES)},d=${JSON.stringify(fallback)},k=${JSON.stringify(THEME_KEY)},t=d;
try{var q=new URLSearchParams(location.search).get('theme');if(q&&T[q]){if(q===d)localStorage.removeItem(k);else localStorage.setItem(k,q);}var s=localStorage.getItem(k);if(s&&T[s])t=s;}catch(e){}
var r=document.documentElement,c=T[t];r.setAttribute('data-theme',t);r.style.setProperty('--boot-deep',c.deep);r.style.setProperty('--boot-wine',c.wine);
var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',c.deep);})();`;
        return html.replace('%THEME_BOOT%', script);
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), seoFiles(), themeBoot()],
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    chunkSizeWarningLimit: 600
  }
});
