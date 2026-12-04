import { motion } from 'motion/react';
import { drawPath } from '../motion/variants';

/* Line-art legal icons whose strokes draw themselves.
   They inherit the parent's variant state ("hidden" / "show"). */
const P = ({ d, i = 0 }) => <motion.path d={d} variants={drawPath(0.1 + i * 0.12, 1.6)} />;
const C = ({ cx, cy, r, i = 0 }) => <motion.circle cx={cx} cy={cy} r={r} variants={drawPath(0.1 + i * 0.12, 1.2)} />;

const ICONS = {
  civil: (
    <>
      <P d="M6 18 24 8l18 10H6Z" />
      <P d="M8 20h32" i={1} />
      <P d="M11 22v14M19 22v14M29 22v14M37 22v14" i={2} />
      <P d="M6 40h36M4 44h40" i={3} />
    </>
  ),
  general: (
    <>
      <P d="M24 6v34M14 42h20" />
      <P d="M8 12h32" i={1} />
      <P d="M8 12 3 26h10L8 12ZM40 12l-5 14h10l-5-14Z" i={2} />
      <P d="M3 26a5 3 0 0 0 10 0M35 26a5 3 0 0 0 10 0" i={3} />
      <C cx="24" cy="8" r="2" i={1} />
    </>
  ),
  trial: (
    <>
      <P d="m22 8 12 12-6 6-12-12 6-6Z" />
      <P d="m19 11 12 12" i={1} />
      <P d="m25 23 15 15-3 3-15-15" i={2} />
      <P d="M6 42h18M10 37h10" i={3} />
    </>
  ),
  dispute: (
    <>
      <P d="M6 16h24l-6-6" />
      <P d="M42 32H18l6 6" i={1} />
      <C cx="38" cy="16" r="4" i={2} />
      <C cx="10" cy="32" r="4" i={3} />
    </>
  ),
  docs: (
    <>
      <P d="M12 4h18l8 8v30H12V4Z" />
      <P d="M30 4v8h8" i={1} />
      <P d="M18 18h14M18 24h14M18 30h8" i={2} />
      <C cx="33" cy="36" r="4" i={3} />
    </>
  )
};

export function LegalIcon({ name, className = '' }) {
  return (
    <svg className={`icon ${className}`} viewBox="0 0 48 48" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}
