import { motion } from 'motion/react';
import { drawPath } from '../motion/variants';

/* Scales of justice, drawn as line work so it can be traced in with pathLength */
export const SCALES = [
  'M32 9 V55',
  'M30 7 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0',
  'M11 18 Q32 13 53 18',
  'M11 18 L4.5 35 M11 18 L17.5 35',
  'M3 35 H19 Q11 44 3 35',
  'M53 18 L46.5 35 M53 18 L59.5 35',
  'M45 35 H61 Q53 44 45 35',
  'M24 55 H40 M19 59 H45'
];

/* Static or animated emblem. `play` animates the strokes in (inherits
   `hidden`/`show` from a parent when `inherit` is true). */
export function Scales({ className = '', animate = false, play, delay = 0, duration = 1.6, step = 0.12, inherit = false }) {
  if (!animate) {
    return (
      <svg className={`scales ${className}`} viewBox="0 0 64 64" aria-hidden="true">
        {SCALES.map((d, i) => <path key={i} d={d} />)}
      </svg>
    );
  }
  const control = inherit ? {} : { initial: 'hidden', animate: play === undefined ? 'show' : play ? 'show' : 'hidden' };
  return (
    <motion.svg className={`scales ${className}`} viewBox="0 0 64 64" aria-hidden="true" {...control}>
      {SCALES.map((d, i) => <motion.path key={i} d={d} variants={drawPath(delay + i * step, duration)} />)}
    </motion.svg>
  );
}

/* Ornamental divider: rule — scales — rule */
export function Ornament({ className = '', light = false }) {
  return (
    <motion.div
      className={`ornament ${light ? 'ornament--light' : ''} ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.8 }}
      aria-hidden="true"
    >
      <motion.span className="ornament__rule" variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.2, ease: [0.76, 0, 0.24, 1] } } }} style={{ transformOrigin: 'right' }} />
      <Scales animate inherit className="ornament__mark" duration={1.2} step={0.08} delay={0.2} />
      <motion.span className="ornament__rule" variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.2, ease: [0.76, 0, 0.24, 1] } } }} style={{ transformOrigin: 'left' }} />
    </motion.div>
  );
}
