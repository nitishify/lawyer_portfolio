/* =====================================================================
   Site context: a small path router plus the translation system.
   URLs:  /                      English home
          /hi/                   Hindi home
          /resources/<slug>      English article
          /hi/resources/<slug>   Hindi article
   All visible text comes from src/i18n/{en,hi}.json and
   src/i18n/articles.{en,hi}.json — never from component code.
   ===================================================================== */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import en from './i18n/en.json';
import articlesEn from './i18n/articles.en.json';
import ARTICLES from './content/articles.json';
import { ease, easeInOut } from './motion/variants';
import { Scales } from './components/Emblem';

export const LANGS = ['en', 'hi'];
export const LANG_KEY = 'skb-lang';
const cache = { en: { dict: en, articles: articlesEn } };

/* Hindi is loaded on demand so English visitors never download it */
export async function loadLang(lang) {
  if (cache[lang]) return;
  if (lang === 'hi') {
    const [d, a] = await Promise.all([import('./i18n/hi.json'), import('./i18n/articles.hi.json')]);
    cache.hi = { dict: d.default, articles: a.default };
  }
}

export function parsePath(pathname) {
  let p = pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/';
  let lang = 'en';
  if (p === '/hi' || p.startsWith('/hi/')) { lang = 'hi'; p = p.slice(3) || '/'; }
  if (p === '/') return { lang, page: 'home' };
  if (p === '/resources') return { lang, page: 'home', section: 'resources' };
  const m = p.match(/^\/resources\/([a-z0-9-]+)$/);
  if (m && ARTICLES.some((a) => a.slug === m[1])) return { lang, page: 'article', slug: m[1] };
  return { lang, page: '404' };
}

export function buildPath(lang, page = 'home', slug) {
  const base = lang === 'hi' ? '/hi' : '';
  if (page === 'article') return `${base}/resources/${slug}`;
  return `${base}/`;
}

export const readStoredLang = () => { try { return localStorage.getItem(LANG_KEY); } catch { return null; } };
const storeLang = (l) => { try { localStorage.setItem(LANG_KEY, l); } catch { /* storage blocked */ } };

const SiteCtx = createContext(null);
export const useSite = () => useContext(SiteCtx);
export const useT = () => useContext(SiteCtx).t;

export function SiteProvider({ children }) {
  const reduce = useReducedMotion();
  const [loc, setLoc] = useState(() => ({ path: window.location.pathname, hash: window.location.hash }));
  const route = useMemo(() => parsePath(loc.path), [loc.path]);
  const lang = route.lang;
  const { dict, articles } = cache[lang] || cache.en;
  const [switching, setSwitching] = useState(null);

  useEffect(() => {
    const onPop = () => setLoc({ path: window.location.pathname, hash: window.location.hash });
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Keep <html lang>, and remember the language for the next visit
  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    storeLang(lang);
  }, [lang]);

  const navigate = useCallback((to, { replace = false, hash = '' } = {}) => {
    window.history[replace ? 'replaceState' : 'pushState'](null, '', to + hash);
    setLoc({ path: to, hash });
  }, []);

  const t = useCallback((key, vars) => {
    let v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict);
    if (v == null) v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), en);
    if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
    return v ?? key;
  }, [dict]);

  const pathFor = useCallback((page = 'home', slug, l = lang) => buildPath(l, page, slug), [lang]);

  const applyLang = useCallback((next) => {
    const r = parsePath(window.location.pathname);
    const target = r.page === 'article' ? buildPath(next, 'article', r.slug) : r.page === '404' ? buildPath(next) : buildPath(next);
    navigate(target, { replace: true, hash: r.page === 'home' ? window.location.hash : '' });
  }, [navigate]);

  const setLang = useCallback(async (next) => {
    if (next === lang || switching) return;
    storeLang(next);
    await loadLang(next);
    if (reduce) { applyLang(next); return; }
    setSwitching(next);
  }, [lang, switching, reduce, applyLang]);

  const value = useMemo(() => ({
    lang, route, hash: loc.hash, t, dict, articles, articleList: ARTICLES, navigate, pathFor, setLang, switching
  }), [lang, route, loc.hash, t, dict, articles, navigate, pathFor, setLang, switching]);

  return (
    <SiteCtx.Provider value={value}>
      {children}
      <AnimatePresence>
        {switching && (
          <motion.div
            key="lang-curtain"
            className="curtain curtain--lang"
            initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 0% 100%)' }}
            transition={{ duration: 0.6, ease: easeInOut }}
            onAnimationComplete={(def) => {
              if (!switching || def?.clipPath !== 'inset(0% 0% 0% 0%)') return; // only once covered, not on exit
              applyLang(switching);
              setTimeout(() => setSwitching(null), 260);
            }}
            aria-hidden="true"
          >
            <motion.div
              className="curtain__label"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.45, ease, delay: 0.12 }}
            >
              <Scales className="curtain__mark" />
              <span className="curtain__text" lang={switching}>{switching === 'hi' ? 'हिंदी' : 'English'}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SiteCtx.Provider>
  );
}

/* Internal link: uses client-side navigation, keeps normal browser
   behaviour for new-tab clicks. */
export function Link({ to, hash = '', children, onClick, ...rest }) {
  const { navigate } = useSite();
  return (
    <a
      href={to + hash}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(to, { hash });
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/* Estimated reading time from an article body */
export function readingMinutes(body, lang) {
  const words = body.reduce((n, b) => n + JSON.stringify(Object.values(b)).split(/\s+/).length, 0);
  return Math.max(1, Math.round(words / (lang === 'hi' ? 170 : 200)));
}

export function formatDate(iso, lang) {
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(iso + 'T00:00:00'));
}
