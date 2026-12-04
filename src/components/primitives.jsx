import { Fragment, useEffect, useRef } from 'react';
import {
  motion, useScroll, useTransform, useSpring, useMotionValue,
  useInView, useReducedMotion, animate
} from 'motion/react';
import {
  lineRise, stagger, viewport, maskReveal, settle, drawX,
  buttonFill, buttonArrow, tap, fadeUp
} from '../motion/variants';
import { useNav } from './NavContext';
import { useSite } from '../site';

/* ------------------------------------------------------------------
   SplitText — words rise out of masks in sequence.
   `accent` words render in gold italic. Pass `play` to control it
   (hero); otherwise it animates when scrolled into view.
   ------------------------------------------------------------------ */
export function SplitText({
  text, as = 'h2', className = '', accent = [], delay = 0, gap = 0.06, play, amount = 0.4
}) {
  const Tag = motion[as];
  // "\n" in the text forces a line break; words keep one continuous stagger.
  const lines = text.split('\n').map((l) => l.trim().split(/\s+/));
  const plain = text.replace(/\s*\n\s*/g, ' ');
  const clean = (w) => w.replace(/[.,!?;:।]/g, '');
  const control = play === undefined
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount } }
    : { initial: 'hidden', animate: play ? 'show' : 'hidden' };
  return (
    <Tag key={text} className={`split ${className}`} variants={stagger(gap, delay)} {...control}>
      <span className="sr-only">{plain}</span>
      <span aria-hidden="true">
        {lines.map((words, li) => (
          <span className={lines.length > 1 ? 'split__line' : undefined} key={li}>
            {words.map((w, i) => (
              <Fragment key={i}>
                <span className="split__word">
                  <motion.span
                    className={`split__inner${accent.includes(clean(w)) ? ' is-accent' : ''}`}
                    variants={lineRise}
                  >
                    {w}
                  </motion.span>
                </span>
                {i < words.length - 1 ? ' ' : ''}
              </Fragment>
            ))}
            {lines.length === 1 || li === lines.length - 1 ? '' : ' '}
          </span>
        ))}
      </span>
    </Tag>
  );
}

/* Generic in-view reveal wrapper */
export function Reveal({ as = 'div', variants = fadeUp, delay = 0, className = '', children, amount, ...rest }) {
  const Tag = motion[as];
  const v = delay
    ? { ...variants, show: { ...variants.show, transition: { ...variants.show.transition, delay } } }
    : variants;
  return (
    <Tag
      className={className}
      variants={v}
      initial="hidden"
      whileInView="show"
      viewport={amount ? { once: true, amount } : viewport}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* Container that staggers its motion children */
export function Stagger({ as = 'div', gap = 0.1, delay = 0, className = '', children, amount = 0.2, ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      variants={stagger(gap, delay)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------
   MaskImage — frame opens with a clip-path, photo settles from zoom,
   and drifts with a gentle parallax while scrolling.
   ------------------------------------------------------------------ */
export function MaskImage({
  src, alt, width, height, className = '', parallax = 0.08, eager = false, position = '50% 30%', play
}) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : [`${-parallax * 100}%`, `${parallax * 100}%`]);
  const control = play === undefined
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.25 } }
    : { initial: 'hidden', animate: play ? 'show' : 'hidden' };
  // The in-view check runs on the unclipped wrapper: a fully clipped
  // element never registers as visible.
  return (
    <motion.div ref={ref} className={`mask-wrap ${className}`} {...control}>
      <motion.figure className="mask" variants={maskReveal}>
      <motion.div className="mask__drift" style={{ y }}>
        <motion.img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          decoding="async"
          style={{ objectPosition: position }}
          variants={settle}
        />
      </motion.div>
      </motion.figure>
    </motion.div>
  );
}

/* Parallax — children drift at a different speed from the scroll */
export function Parallax({ speed = 0.15, className = '', children, as = 'div' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [speed * 200, -speed * 200]);
  const Tag = motion[as];
  return <Tag ref={ref} className={className} style={{ y }}>{children}</Tag>;
}

/* ------------------------------------------------------------------
   Button — magnetic pull, gold fill rising on hover, press feedback.
   Anchors to "#section" use the page-transition navigation.
   ------------------------------------------------------------------ */
export function Button({ href, children, variant = 'gold', arrow = false, type, onClick, className = '', external, ...rest }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { goTo } = useNav();
  const { navigate } = useSite();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (e) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
  };
  const onLeave = () => { x.set(0); y.set(0); };

  const handleClick = (e) => {
    if (href && href.startsWith('#') && href.length > 1) {
      e.preventDefault();
      goTo(href.slice(1));
    } else if (href && href.startsWith('/') && !external && e.button === 0 && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      navigate(href);
    }
    onClick?.(e);
  };

  const Tag = href ? motion.a : motion.button;
  return (
    <Tag
      ref={ref}
      href={href}
      type={href ? undefined : type || 'button'}
      className={`btn btn--${variant} ${className}`}
      style={{ x: sx, y: sy }}
      initial="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap={tap}
      animate="rest"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={handleClick}
      {...(external ? { target: '_blank', rel: 'noopener' } : {})}
      {...rest}
    >
      <motion.span className="btn__fill" variants={buttonFill} aria-hidden="true" />
      <span className="btn__label">{children}</span>
      {arrow && (
        <motion.svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true" variants={buttonArrow}>
          <path d="M4 12h15M13 6l6 6-6 6" />
        </motion.svg>
      )}
    </Tag>
  );
}

/* Section marker: numeral, drawn gold rule, label */
export function SectionLabel({ num, children, light = false }) {
  return (
    <motion.div
      className={`label${light ? ' label--light' : ''}`}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      variants={stagger(0.12)}
    >
      <motion.span className="label__num" variants={fadeUp}>{num}</motion.span>
      <motion.span className="label__rule" variants={drawX} />
      <motion.span className="label__text" variants={fadeUp}>{children}</motion.span>
      {num && (
        <motion.span
          className="label__ghost"
          aria-hidden="true"
          variants={{ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 1.6, ease: [0.22, 1, 0.36, 1] } } }}
        >
          {num}
        </motion.span>
      )}
    </motion.div>
  );
}

/* Gold separator that draws itself when seen */
export function GoldRule({ className = '' }) {
  return (
    <motion.span
      className={`rule ${className}`}
      variants={drawX}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      aria-hidden="true"
    />
  );
}

/* Number that counts up once in view */
export function Counter({ to, from = 0, duration = 1.8 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView || !ref.current) return;
    if (reduce) { ref.current.textContent = to; return; }
    const controls = animate(from, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v); }
    });
    return () => controls.stop();
  }, [inView, from, to, duration, reduce]);
  return <span ref={ref}>{reduce ? to : from}</span>;
}

/* Section that opens from inset edges as it scrolls into view —
   the distinctive transition into each burgundy chapter. */
export function OpeningSection({ id, className = '', children, labelledBy }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 25%'] });
  const inset = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [6, 0]);
  const clipPath = useTransform(inset, (v) => `inset(0% ${v}% 0% ${v}%)`);
  return (
    <motion.section id={id} ref={ref} className={className} style={{ clipPath }} aria-labelledby={labelledBy}>
      {children}
    </motion.section>
  );
}
