import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'motion/react';
import Loader from './components/Loader';
import Disclaimer from './components/Disclaimer';
import Header from './components/Header';
import Footer from './components/Footer';
import Cursor from './components/Cursor';
import ScrollTop from './components/ScrollTop';
import { NavProvider } from './components/NavContext';
import { SiteProvider, useSite } from './site';
import { easeInOut, ease } from './motion/variants';
import Home from './pages/Home';
import ArticlePage from './pages/ArticlePage';
import NotFound from './pages/NotFound';

const ACK_KEY = 'skb-disclaimer-ack';
const hasAck = () => { try { return sessionStorage.getItem(ACK_KEY) === '1'; } catch { return true; } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />;
}

/* Page transition between the home page, articles and the 404 page */
const page = {
  initial: { opacity: 0, y: 40 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
  exit: { opacity: 0, y: -30, transition: { duration: 0.4, ease: easeInOut } }
};

function Pages({ ready }) {
  const { route } = useSite();
  const key = route.page === 'article' ? `article-${route.slug}` : route.page;
  const first = useRef(true);

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={() => {
        // New page starts at the top unless it is heading for a #section
        if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
      }}
    >
      <motion.div
        key={key}
        variants={page}
        initial={first.current ? false : 'initial'}
        animate="enter"
        exit="exit"
        onAnimationStart={() => { first.current = false; }}
      >
        {route.page === 'home' && <Home ready={ready} />}
        {route.page === 'article' && <ArticlePage slug={route.slug} />}
        {route.page === '404' && <NotFound />}
      </motion.div>
    </AnimatePresence>
  );
}

function Shell() {
  const { t } = useSite();
  const [loading, setLoading] = useState(true);
  const [disclaimer, setDisclaimer] = useState(null); // null | 'mandatory' | 'optional'
  const [ready, setReady] = useState(false);
  const [quick] = useState(hasAck); // a refresh within the same visit gets a shorter entrance

  // Page entrance: wait for fonts (max 3.5s) and a short minimum so the
  // emblem animation can finish, then part the doors.
  useEffect(() => {
    if ('scrollRestoration' in history && !location.hash) { history.scrollRestoration = 'manual'; window.scrollTo(0, 0); }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    Promise.race([Promise.all([document.fonts?.ready, wait(reduce ? 0 : quick ? 1050 : 2100)]), wait(3500)]).then(() => {
      setLoading(false);
      if (hasAck()) setTimeout(() => setReady(true), reduce ? 0 : 650);
      else setTimeout(() => setDisclaimer('mandatory'), reduce ? 0 : 700);
    });
  }, [quick]);

  const agree = useCallback(() => {
    try { sessionStorage.setItem(ACK_KEY, '1'); } catch { /* storage blocked */ }
    setDisclaimer(null);
    setTimeout(() => setReady(true), 500);
  }, []);
  const closeOptional = useCallback(() => setDisclaimer(null), []);

  return (
    <NavProvider>
      <a className="skip-link" href="#main">{t('common.skip')}</a>
      <ScrollProgress />
      <Header ready={ready} />
      <main id="main">
        <Pages ready={ready} />
      </main>
      <Footer onOpenDisclaimer={() => setDisclaimer('optional')} />
      <ScrollTop />
      <Cursor />

      <AnimatePresence>{loading && <Loader key="loader" quick={quick} />}</AnimatePresence>
      <AnimatePresence>
        {disclaimer && (
          <Disclaimer
            key="disclaimer"
            mandatory={disclaimer === 'mandatory'}
            onAgree={agree}
            onClose={closeOptional}
          />
        )}
      </AnimatePresence>
    </NavProvider>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteProvider>
        <Shell />
      </SiteProvider>
    </MotionConfig>
  );
}
