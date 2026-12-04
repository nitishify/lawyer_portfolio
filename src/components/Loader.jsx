import { motion } from 'motion/react';
import { useT } from '../site';
import { ease, easeInOut } from '../motion/variants';
import { Scales } from './Emblem';

/* Page entrance: the scales of justice are traced in gold, the advocate's
   name rises beneath them, and the two halves of the screen part like
   chamber doors (exit handled by AnimatePresence). `quick` is used on a
   refresh within the same visit. */
export default function Loader({ quick = false }) {
  const tr = useT();
  const t = quick ? 0.55 : 1;
  const door = (dir) => ({
    initial: { x: '0%' },
    exit: { x: dir === 'l' ? '-101%' : '101%', transition: { duration: 1.15, ease: easeInOut, delay: 0.25 } }
  });

  return (
    <motion.div className="loader" aria-hidden="true" exit={{ pointerEvents: 'none', transition: { duration: 1.4 } }}>
      <motion.div className="loader__door loader__door--l" {...door('l')} />
      <motion.div className="loader__door loader__door--r" {...door('r')} />

      <motion.div className="loader__inner" exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.4, ease } }}>
        <Scales animate className="loader__scales" delay={0.1 * t} duration={1.3 * t} step={0.1 * t} />
        <div className="loader__name">
          <span className="loader__mask">
            <motion.span initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 1 * t, ease, delay: 0.55 * t }}>
              {tr('common.name')}
            </motion.span>
          </span>
        </div>
        <motion.span
          className="loader__rule"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.3 * t, ease: easeInOut, delay: 0.7 * t }}
        />
        <motion.span
          className="loader__caption"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 * t, ease, delay: 0.95 * t }}
        >
          {tr('loader.caption')}
        </motion.span>
      </motion.div>
    </motion.div>
  );
}
