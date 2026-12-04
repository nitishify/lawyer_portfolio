import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { easeInOut } from '../motion/variants';
import { useSite } from '../site';
import { Scales } from './Emblem';

const NavCtx = createContext({ goTo: () => {} });
export const useNav = () => useContext(NavCtx);

export const SECTION_ORDER = ['top', 'about', 'practice', 'journey', 'philosophy', 'principles', 'process', 'resources', 'faq', 'gallery', 'contact'];

export function jump(id, smooth) {
  const el = id === 'top' ? document.body : document.getElementById(id);
  if (!el) return false;
  // Sections carry their own top padding, so they align flush to the viewport.
  const top = id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'instant' });
  if (id !== 'top') {
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
  return true;
}

/* Section navigation with a page-transition curtain: the burgundy curtain
   rises, the page moves to the chosen section behind it, then it lifts.
   From an article page, it returns to the home page at that section. */
export function NavProvider({ children }) {
  const reduce = useReducedMotion();
  const { route, navigate, pathFor, t } = useSite();
  const [target, setTarget] = useState(null);
  const [covering, setCovering] = useState(false);

  const goTo = useCallback((id) => {
    if (route.page !== 'home') {
      navigate(pathFor('home'), { hash: id === 'top' ? '' : `#${id}` });
      return;
    }
    if (reduce) {
      jump(id, false);
      window.history.replaceState(null, '', id === 'top' ? window.location.pathname : `#${id}`);
      return;
    }
    setTarget(id);
    setCovering(true);
  }, [route.page, navigate, pathFor, reduce]);

  const index = SECTION_ORDER.indexOf(target);
  const label = target ? t(`sections.${target}`) : '';

  return (
    <NavCtx.Provider value={{ goTo }}>
      {children}
      <AnimatePresence>
        {covering && (
          <motion.div
            key="curtain"
            className="curtain"
            initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.65, ease: easeInOut }}
            onAnimationComplete={(def) => {
              if (def?.clipPath !== 'inset(0% 0% 0% 0%)') return;
              jump(target, false);
              window.history.replaceState(null, '', target === 'top' ? window.location.pathname : `#${target}`);
              setTimeout(() => setCovering(false), 120);
            }}
            aria-hidden="true"
          >
            <motion.div
              className="curtain__label"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              {index > 0 ? <span className="curtain__num">{String(index).padStart(2, '0')}</span> : <Scales className="curtain__mark" />}
              <span className="curtain__text">{label}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </NavCtx.Provider>
  );
}
