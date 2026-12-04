import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { ease, menuItem, menuList, menuPanel } from '../motion/variants';
import { useNav } from './NavContext';
import { Button } from './primitives';
import { Scales } from './Emblem';
import LangSwitch from './LangSwitch';
import ThemeSwitch from './ThemeSwitch';
import { useSite } from '../site';

/* Which section is currently in the middle of the viewport */
function useActiveSection(ids, page) {
  const [active, setActive] = useState(null);
  useEffect(() => {
    setActive(null);
    if (page !== 'home') return undefined;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids, page]);
  return active;
}

const ids = ['top', 'about', 'practice', 'resources', 'faq', 'contact'];

export default function Header({ ready }) {
  const { goTo } = useNav();
  const { t, route, pathFor } = useSite();
  const NAV = t('nav');
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(null);
  const active = useActiveSection(ids, route.page);

  // The bar stays fixed and visible; once the page moves it becomes a
  // solid burgundy glass bar so it reads the same over every section.
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24));
  useEffect(() => { setScrolled(window.scrollY > 24); }, [route]);

  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', open);
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const navigate = (e, id) => {
    e.preventDefault();
    setOpen(false);
    goTo(id);
  };

  return (
    <>
      <motion.header
        className={`header is-dark${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}
        initial={{ y: -100 }}
        animate={{ y: ready ? 0 : -100 }}
        transition={{ duration: 0.8, ease }}
      >
        <div className="header__inner container">
          <a href={pathFor('home')} className="brand" onClick={(e) => navigate(e, 'top')} aria-label={t('common.brandHome')}>
            <span className="brand__mark" aria-hidden="true"><Scales /></span>
            <span className="brand__text">
              <span className="brand__name">{t('common.name')}</span>
              <span className="brand__role">{t('common.advocate')}</span>
            </span>
          </a>

          <nav className="nav" aria-label="Primary">
            <LayoutGroup>
              <ul className="nav__list" onMouseLeave={() => setHover(null)}>
                {NAV.filter((n) => n.id !== 'contact').map((n) => {
                  const show = hover ? hover === n.id : active === n.id;
                  return (
                    <li key={n.id}>
                      <a
                        href={n.id === 'top' ? pathFor('home') : `${pathFor('home')}#${n.id}`}
                        className={`nav__link${active === n.id ? ' is-active' : ''}`}
                        aria-current={active === n.id ? 'true' : undefined}
                        onMouseEnter={() => setHover(n.id)}
                        onClick={(e) => navigate(e, n.id)}
                      >
                        {n.label}
                        {show && <motion.span layoutId="nav-underline" className="nav__underline" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </LayoutGroup>
          </nav>

          <ThemeSwitch className="header__theme" />
          <LangSwitch id="lang-head" className="header__lang lang--light" />
          <Button href="#contact" variant={scrolled ? 'gold' : 'outline-light'} className="header__cta">{NAV.find((n) => n.id === 'contact').label}</Button>

          <button
            type="button"
            className="burger"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t('common.menuClose') : t('common.menuOpen')}
            onClick={() => setOpen((o) => !o)}
          >
            <motion.span animate={open ? { rotate: 45, y: 4.5 } : { rotate: 0, y: 0 }} transition={{ duration: 0.5, ease }} />
            <motion.span animate={open ? { rotate: -45, y: -4.5, width: 24 } : { rotate: 0, y: 0, width: 16 }} transition={{ duration: 0.5, ease }} />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            className="mobile-nav"
            variants={menuPanel}
            initial="closed"
            animate="open"
            exit="closed"
            data-tone="dark"
          >
            <motion.ol className="mobile-nav__list" variants={menuList}>
              {NAV.map((n, i) => (
                <li key={n.id} className="mobile-nav__item">
                  <motion.a href={n.id === 'top' ? pathFor('home') : `${pathFor('home')}#${n.id}`} variants={menuItem} onClick={(e) => navigate(e, n.id)} whileTap={{ x: 8 }}>
                    <span className="mobile-nav__num">{String(i + 1).padStart(2, '0')}</span>
                    {n.label}
                  </motion.a>
                </li>
              ))}
            </motion.ol>
            <motion.div
              className="mobile-nav__foot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.6 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <LangSwitch id="lang-menu" className="lang--light" />
              <p>{t('common.court')}<br />{t('common.languages')}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
