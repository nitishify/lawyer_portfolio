import { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { ease } from '../motion/variants';
import { useT } from '../site';

/* Floating "back to top" control with a ring that fills with the scroll */
export default function ScrollTop() {
  const t = useT();
  const { scrollY, scrollYProgress } = useScroll();
  const ring = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > 900));

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          className="totop"
          aria-label={t('common.toTop')}
          onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}
          initial={{ opacity: 0, y: 24, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.8 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.92 }}
          transition={{ duration: 0.45, ease }}
        >
          <svg className="totop__ring" viewBox="0 0 52 52" aria-hidden="true">
            <circle cx="26" cy="26" r="24" className="totop__track" />
            <motion.circle cx="26" cy="26" r="24" className="totop__fill" style={{ pathLength: ring }} />
          </svg>
          <svg className="totop__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
