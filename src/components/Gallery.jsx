import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ease, easeInOut, fadeUp } from '../motion/variants';
import { useT } from '../site';
import { Reveal, SectionLabel, SplitText, Stagger } from './primitives';

/* Lightbox: the photograph grows out of its thumbnail (shared layoutId),
   then arrows / swipe / keyboard move between photographs. */
function Lightbox({ items, index, setIndex, onClose, t }) {
  const boxRef = useRef(null);
  const [dir, setDir] = useState(0);
  const item = items[index];
  const go = useCallback((d) => { setDir(d); setIndex((i) => (i + d + items.length) % items.length); }, [items.length, setIndex]);

  useEffect(() => {
    const prev = document.activeElement;
    boxRef.current?.querySelector('.lb__close')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'Tab') {
        const f = boxRef.current.querySelectorAll('button');
        const first = f[0]; const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('is-locked');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('is-locked');
      prev?.focus?.();
    };
  }, [go, onClose]);

  return (
    <motion.div
      className="lb"
      ref={boxRef}
      role="dialog"
      aria-modal="true"
      aria-label={t('gallery.dialog')}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.1 } }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="lb__stage" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.figure
            key={item.src}
            className="lb__figure"
            custom={dir}
            layoutId={dir === 0 ? `gal-${item.src}` : undefined}
            initial={dir === 0 ? false : { opacity: 0, x: dir * 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -dir * 80 }}
            transition={{ duration: 0.6, ease }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => { if (info.offset.x < -70) go(1); else if (info.offset.x > 70) go(-1); }}
          >
            <img src={item.src} alt={item.alt} width={item.w} height={item.h} draggable="false" />
          </motion.figure>
        </AnimatePresence>
      </div>
      <motion.div
        className="lb__bar"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1, transition: { duration: 0.6, ease, delay: 0.25 } }}
        exit={{ y: 30, opacity: 0, transition: { duration: 0.2 } }}
      >
        <p className="lb__caption">
          <span className="lb__cat">{item.cat}</span>
          {item.caption}
        </p>
        <p className="lb__count" aria-live="polite">{t('gallery.counter', { i: index + 1, n: items.length })}</p>
        <div className="lb__nav">
          <button type="button" onClick={() => go(-1)} aria-label={t('common.previous')}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" onClick={() => go(1)} aria-label={t('common.next')}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
          </button>
          <button type="button" className="lb__close" onClick={onClose} aria-label={t('common.close')}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Gallery() {
  const t = useT();
  const items = t('gallery.items');
  const [index, setIndex] = useState(null);

  return (
    <section id="gallery" className="gallery section" aria-labelledby="gallery-title">
      <div className="container">
        <SectionLabel num="09">{t('gallery.label')}</SectionLabel>
        <div className="gallery__head">
          <SplitText as="h2" className="display display--lg" text={t('gallery.heading')} accent={t('gallery.accent')} />
          <span id="gallery-title" className="sr-only">{t('gallery.label')}</span>
          <Reveal as="p" className="gallery__lede">{t('gallery.lede')}</Reveal>
        </div>

        <Stagger as="ul" className="ggrid" gap={0.1} amount={0.1}>
          {items.map((it, i) => (
            <motion.li key={it.src} className={`gitem gitem--${i + 1}`} variants={fadeUp}>
              <button type="button" className="gitem__btn" onClick={() => setIndex(i)} aria-label={`${t('gallery.open')}: ${it.caption}`} data-cursor>
                <motion.span
                  className="gitem__frame"
                  layoutId={`gal-${it.src}`}
                  variants={{
                    hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
                    show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.3, ease: easeInOut } }
                  }}
                >
                  <img src={it.src} alt={it.alt} width={it.w} height={it.h} loading="lazy" decoding="async" />
                </motion.span>
                <span className="gitem__cap">
                  <span className="gitem__cat">{it.cat}</span>
                  <span className="gitem__title">{it.caption}</span>
                  <span className="gitem__plus" aria-hidden="true">+</span>
                </span>
              </button>
            </motion.li>
          ))}
        </Stagger>

        <Reveal as="p" className="gallery__note">{t('gallery.note')}</Reveal>
      </div>

      <AnimatePresence>
        {index !== null && (
          <Lightbox items={items} index={index} setIndex={setIndex} onClose={() => setIndex(null)} t={t} />
        )}
      </AnimatePresence>
    </section>
  );
}
