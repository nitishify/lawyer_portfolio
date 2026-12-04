/* Reusable motion variants and timing — every animation in the site
   draws from here so the motion language stays consistent. */

export const ease = [0.22, 1, 0.36, 1];        // soft, editorial ease-out
export const easeInOut = [0.76, 0, 0.24, 1];   // cinematic in-out for masks

export const viewport = { once: true, amount: 0.3 };
export const viewportEarly = { once: true, amount: 0.12 };

export const stagger = (staggerChildren = 0.08, delayChildren = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren, delayChildren } }
});

export const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease } }
};

export const fade = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 1.2, ease } }
};

/* Word/line rising out of an overflow-hidden mask */
export const lineRise = {
  hidden: { y: '115%', rotate: 3 },
  show: { y: '0%', rotate: 0, transition: { duration: 1.1, ease } }
};

/* Image frame opening from the bottom */
export const maskReveal = {
  hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
  show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.5, ease: easeInOut } }
};

/* Image inside a mask settling from a slight zoom */
export const settle = {
  hidden: { scale: 1.28 },
  show: { scale: 1, transition: { duration: 2, ease } }
};

/* Thin gold rule drawing across */
export const drawX = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 1.3, ease: easeInOut } }
};

/* SVG stroke drawing */
export const drawPath = (delay = 0, duration = 2.2) => ({
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { pathLength: { delay, duration, ease: easeInOut }, opacity: { delay, duration: 0.3 } } }
});

/* Mobile navigation panel and its links */
export const menuPanel = {
  closed: { clipPath: 'circle(0% at calc(100% - 42px) 40px)', transition: { duration: 0.7, ease: easeInOut } },
  open: { clipPath: 'circle(150% at calc(100% - 42px) 40px)', transition: { duration: 0.9, ease: easeInOut } }
};
export const menuList = {
  closed: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
  open: { transition: { staggerChildren: 0.07, delayChildren: 0.3 } }
};
export const menuItem = {
  closed: { y: '110%', opacity: 0, transition: { duration: 0.4, ease } },
  open: { y: '0%', opacity: 1, transition: { duration: 0.9, ease } }
};

/* Buttons: background fill rising on hover */
export const buttonFill = {
  rest: { y: '101%' },
  hover: { y: '0%', transition: { duration: 0.55, ease } }
};
export const buttonArrow = {
  rest: { x: 0 },
  hover: { x: 5, transition: { duration: 0.45, ease } }
};
export const tap = { scale: 0.97 };
