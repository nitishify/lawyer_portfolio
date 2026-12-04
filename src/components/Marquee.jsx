import { motion, useReducedMotion } from 'motion/react';
import { useT } from '../site';

/* Slow editorial ticker of the practice fields between hero and intro */
export default function Marquee() {
  const reduce = useReducedMotion();
  const t = useT();
  const areas = t('practice.areas');
  const items = [...areas, ...areas];
  return (
    <div className="marquee" aria-hidden="true">
      <motion.div
        className="marquee__track"
        animate={reduce ? undefined : { x: ['0%', '-50%'] }}
        transition={{ duration: 42, ease: 'linear', repeat: Infinity }}
      >
        {items.map((p, i) => (
          <span className="marquee__item" key={i}>
            <span>{p.title}</span>
            <i>✦</i>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
