import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SITE } from '../config';
import { THEMES, currentTheme, setTheme } from '../themes';
import { useSite } from '../site';
import { ease } from '../motion/variants';

const NAMES = Object.keys(THEMES);
const fallback = THEMES[SITE.theme] ? SITE.theme : 'burgundy';

function Swatch({ name }) {
  return <span className="tswatch" style={{ '--sw-a': THEMES[name].deep, '--sw-b': THEMES[name].wine }} aria-hidden="true" />;
}

/* Colour theme picker: a swatch button that opens a small list of the
   four themes. The choice is remembered on this device. */
export default function ThemeSwitch({ className = '' }) {
  const { t } = useSite();
  const [theme, setCurrent] = useState(() => currentTheme() || fallback);
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const toggle = useRef(null);

  useEffect(() => {
    const sync = (e) => setCurrent(e.detail);
    window.addEventListener('skb-theme', sync);
    return () => window.removeEventListener('skb-theme', sync);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const choose = (name) => {
    setOpen(false);
    if (name !== theme) setTheme(name, fallback);
  };

  return (
    <div className={`theme ${className}`} ref={wrap}>
      <button
        ref={toggle}
        type="button"
        className="theme__toggle"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`${t('theme.label')}: ${t(`theme.${theme}`)}`}
        title={t('theme.label')}
        onClick={() => setOpen((o) => !o)}
      >
        <Swatch name={theme} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="theme__menu"
            role="group"
            aria-label={t('theme.label')}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease } }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
          >
            <p className="theme__title">{t('theme.label')}</p>
            {NAMES.map((name) => (
              <button
                key={name}
                type="button"
                className={`theme__opt${name === theme ? ' is-active' : ''}`}
                aria-pressed={name === theme}
                onClick={() => choose(name)}
              >
                <Swatch name={name} />
                <span>{t(`theme.${name}`)}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
