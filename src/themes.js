/* Colour themes. The full palettes live in src/styles/global.css
   (html[data-theme="…"]); these colours per theme are what the page shows
   before the stylesheet loads, the mobile browser bar colour, and the
   swatches in the theme picker. SITE.theme in src/config.js is the default;
   a visitor's own choice (the picker, or ?theme=… in a URL) is remembered
   in localStorage under THEME_KEY. index.html applies it before first paint. */
export const THEMES = {
  burgundy: { deep: '#35121D', wine: '#501C2A' },
  navy: { deep: '#0F1E33', wine: '#1B3150' },
  noir: { deep: '#141414', wine: '#262626' },
  forest: { deep: '#10261D', wine: '#1D3C2F' }
};

export const THEME_KEY = 'skb-theme';

export const currentTheme = () => document.documentElement.getAttribute('data-theme');

export function setTheme(name, fallback) {
  if (!THEMES[name]) return;
  const root = document.documentElement;
  const apply = () => {
    const c = THEMES[name];
    root.setAttribute('data-theme', name);
    root.style.setProperty('--boot-deep', c.deep);
    root.style.setProperty('--boot-wine', c.wine);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c.deep);
  };
  try {
    if (name === fallback) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, name);
  } catch { /* storage blocked: the choice lasts for this page only */ }
  // Cross-fade where the browser supports it; otherwise switch at once
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !reduce) document.startViewTransition(apply);
  else apply();
  window.dispatchEvent(new CustomEvent('skb-theme', { detail: name }));
}
