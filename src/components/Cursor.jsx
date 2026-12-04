import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

/* Subtle desktop cursor: a gold dot with a trailing ring that
   expands over interactive elements. Hidden on touch devices. */
export default function Cursor() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine || reduce) return;
    setEnabled(true);
    const move = (e) => { x.set(e.clientX); y.set(e.clientY); setVisible(true); };
    const over = (e) => setHovering(!!e.target.closest('a, button, input, select, textarea, label, [data-cursor]'));
    const leave = () => setVisible(false);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [reduce, x, y]);

  if (!enabled) return null;
  return (
    <div className="cursor" aria-hidden="true" style={{ opacity: visible ? 1 : 0 }}>
      <motion.span className="cursor__dot" style={{ x, y }} animate={{ scale: hovering ? 0 : 1 }} />
      <motion.span
        className="cursor__ring"
        style={{ x: rx, y: ry }}
        animate={{ scale: hovering ? 1.9 : 1, backgroundColor: hovering ? 'rgba(179,138,82,0.14)' : 'rgba(179,138,82,0)' }}
        transition={{ duration: 0.35 }}
      />
    </div>
  );
}
