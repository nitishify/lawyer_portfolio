import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ease, easeInOut } from '../motion/variants';
import { Button } from './primitives';
import { useT } from '../site';

/* Bar Council of India compliance notice. Mandatory on first visit
   (cannot be dismissed without agreeing); dismissible when reopened. */
export default function Disclaimer({ mandatory, onAgree, onClose }) {
  const boxRef = useRef(null);
  const t = useT();

  useEffect(() => {
    const prev = document.activeElement;
    boxRef.current?.querySelector('button')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && !mandatory) onClose();
      if (e.key === 'Tab') {
        // keep focus inside the dialog
        const f = boxRef.current.querySelectorAll('button, a[href]');
        if (!f.length) return;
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
  }, [mandatory, onClose]);

  return (
    <motion.div
      className="modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.2 } }}
      onClick={(e) => { if (!mandatory && e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        ref={boxRef}
        className="modal__box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="disclaimer-title"
        initial={{ clipPath: 'inset(0% 0% 100% 0%)', y: 30 }}
        animate={{ clipPath: 'inset(0% 0% 0% 0%)', y: 0, transition: { duration: 1, ease: easeInOut } }}
        exit={{ clipPath: 'inset(100% 0% 0% 0%)', transition: { duration: 0.6, ease: easeInOut } }}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.9, ease, delay: 0.45 } }}
        >
          <p className="eyebrow">{t('disclaimer.eyebrow')}</p>
          <h2 id="disclaimer-title" className="modal__title">{t('disclaimer.title')}</h2>
          <p>{t('disclaimer.intro')}</p>
          <ul className="modal__list">
            {t('disclaimer.points').map((p) => <li key={p}>{p}</li>)}
          </ul>
          <div className="modal__actions">
            <Button variant="wine" onClick={onAgree}>{t('disclaimer.agree')}</Button>
            {!mandatory && <button type="button" className="text-link" onClick={onClose}>{t('common.close')}</button>}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
