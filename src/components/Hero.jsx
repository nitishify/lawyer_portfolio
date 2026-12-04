import { useEffect, useRef } from 'react';
import {
  motion, useAnimationFrame, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform
} from 'motion/react';
import { useSite } from '../site';
import { drawPath, ease, fadeUp, stagger, drawX } from '../motion/variants';
import { Button, MaskImage, SplitText } from './primitives';
import { Scales } from './Emblem';
import { useNav } from './NavContext';

/* Courthouse frame around the portrait: pediment, entablature, two
   fluted columns and stepped base, traced in champagne gold.
   Coordinates match the CSS placement of the portrait (viewBox 520×700). */
const FRAME = [
  'M6 112 L260 50 L514 112 Z',                      // pediment
  'M44 104 L260 60 L476 104',                       // inner pediment line
  'M0 112 H520 M0 122 H520',                        // entablature
  'M6 132 H40 M10 138 H36 M480 132 H514 M484 138 H510', // capitals
  'M12 138 V662 M34 138 V662 M20 146 V654 M27 146 V654', // left column
  'M486 138 V662 M508 138 V662 M493 146 V654 M500 146 V654', // right column
  'M6 662 H40 M480 662 H514',                       // column bases
  'M0 676 H520 M-12 690 H532'                       // steps
];

/* 3D portrait: the frame, portrait, pediment mark and seal sit on separate
   depth planes inside one tilting stage. The stage follows the pointer on
   desktop and sways gently on its own on touch screens or when idle. */
const MAX_X = 7;   // degrees, up/down
const MAX_Y = 11;  // degrees, left/right

function useTilt(stageRef, sectionRef, play, reduce) {
  const pointer = useRef({ x: 0, y: 0, active: false });
  const tx = useMotionValue(0); // -1..1
  const ty = useMotionValue(0);
  const sx = useSpring(tx, { stiffness: 70, damping: 16, mass: 0.9 });
  const sy = useSpring(ty, { stiffness: 70, damping: 16, mass: 0.9 });
  const rotateY = useTransform(sx, (v) => v * MAX_Y);
  const rotateX = useTransform(sy, (v) => -v * MAX_X);
  // Light follows the tilt: glare position and opposite shadow
  const gx = useTransform(sx, [-1, 1], [15, 85]);
  const gy = useTransform(sy, [-1, 1], [10, 70]);
  const glare = useMotionTemplate`radial-gradient(120% 90% at ${gx}% ${gy}%, rgba(255, 236, 200, .26), rgba(255, 236, 200, .06) 38%, transparent 62%)`;
  const shX = useTransform(sx, (v) => -v * 34);
  const shY = useTransform(sy, (v) => 46 - v * 18);
  const shadow = useMotionTemplate`${shX}px ${shY}px 80px -26px rgba(var(--rgb-abyss), .85)`;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const move = (e) => {
      const r = stageRef.current.getBoundingClientRect();
      const clamp = (v) => Math.max(-1, Math.min(1, v));
      pointer.current = {
        x: clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.9)),
        y: clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 0.75)),
        active: true
      };
    };
    const leave = () => { pointer.current.active = false; };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [sectionRef, stageRef, reduce]);

  // Entrance: the stage swings in from an angle once the page is revealed
  useEffect(() => { if (!play && !reduce) { tx.jump(-1.6); ty.jump(0.5); } }, [play, reduce, tx, ty]);

  useAnimationFrame((time) => {
    if (reduce) { tx.set(0); ty.set(0); return; }
    if (!play) return;
    const p = pointer.current;
    if (p.active) { tx.set(p.x); ty.set(p.y); return; }
    tx.set(Math.sin(time / 2600) * 0.42);
    ty.set(Math.cos(time / 3400) * 0.3);
  });

  return { rotateX, rotateY, glare, shadow };
}

/* Background atmosphere: light falling through a high courtroom window,
   drifting gold dust and a fine film grain. Purely decorative. */
const DUST = Array.from({ length: 26 }, (_, i) => {
  const r = (n) => ((Math.sin((i + 1) * n) * 10000) % 1 + 1) % 1; // deterministic
  return {
    left: `${42 + r(12.9898) * 56}%`,
    top: `${8 + r(78.233) * 84}%`,
    size: 1.5 + r(37.719) * 2.8,
    dur: 14 + r(93.989) * 16,
    delay: -r(11.13) * 30,
    drift: (r(45.164) - 0.5) * 80
  };
});

function Atmosphere({ play }) {
  return (
    <div className="hero__atmos" aria-hidden="true">
      <motion.div
        className="hero__beams"
        initial={{ opacity: 0 }}
        animate={play ? { opacity: 1 } : {}}
        transition={{ duration: 2.4, delay: 0.6 }}
      >
        <span className="beam beam--1" /><span className="beam beam--2" /><span className="beam beam--3" />
      </motion.div>
      <motion.div
        className="hero__dust"
        initial={{ opacity: 0 }}
        animate={play ? { opacity: 1 } : {}}
        transition={{ duration: 2, delay: 1.4 }}
      >
        {DUST.map((d, i) => (
          <span
            key={i}
            style={{ left: d.left, top: d.top, width: d.size, height: d.size, '--dur': `${d.dur}s`, '--delay': `${d.delay}s`, '--drift': `${d.drift}px` }}
          />
        ))}
      </motion.div>
      <div className="hero__grain" />
      <div className="hero__vignette" />
    </div>
  );
}

function CourtFrame({ play }) {
  return (
    <motion.svg
      className="court-frame"
      viewBox="0 0 520 700"
      preserveAspectRatio="none"
      aria-hidden="true"
      initial="hidden"
      animate={play ? 'show' : 'hidden'}
    >
      {FRAME.map((d, i) => <motion.path key={i} d={d} variants={drawPath(0.35 + i * 0.12, 1.8)} />)}
    </motion.svg>
  );
}

export default function Hero({ ready }) {
  const ref = useRef(null);
  const stageRef = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const k = reduce ? 0 : 1;
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -120 * k]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 70 * k]);
  const fadeOut = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0.2]);
  const play = ready;
  const { t, lang } = useSite();
  const hindi = lang === 'hi';
  const { goTo } = useNav();
  const { rotateX, rotateY, glare, shadow } = useTilt(stageRef, ref, play, reduce);

  return (
    <section className="hero" id="top" data-tone="dark" ref={ref} aria-labelledby="hero-name">
      <div className="hero__bg" aria-hidden="true" />
      <Atmosphere play={play} />

      <div className="hero__grid container">
        <motion.div className="hero__copy" style={{ y: copyY, opacity: fadeOut }}>
          <motion.p
            className="eyebrow eyebrow--light hero__eyebrow"
            variants={fadeUp}
            initial="hidden"
            animate={play ? 'show' : 'hidden'}
          >
            <motion.span className="eyebrow__rule" variants={drawX} />
            {t('hero.eyebrow')}
          </motion.p>

          <SplitText
            as="p"
            className="hero__headline"
            text={t('hero.headline')}
            accent={t('hero.accent')}
            play={play}
            delay={0.25}
            gap={0.08}
          />

          <motion.div
            className="hero__identity"
            variants={stagger(0.12, 0.95)}
            initial="hidden"
            animate={play ? 'show' : 'hidden'}
          >
            <motion.span className="hero__divider" variants={drawX} aria-hidden="true" />
            <motion.h1 id="hero-name" className="hero__name" variants={fadeUp}>
              <span className="hero__name-pre">{t('common.advocate')}</span>
              {t('common.name')}
            </motion.h1>
            <motion.p className="hero__intro" variants={fadeUp}>
              {t('hero.intro')}
            </motion.p>
            <motion.div className="hero__ctas" variants={fadeUp}>
              <Button href="#contact" variant="gold" arrow>{t('hero.ctaPrimary')}</Button>
              <Button href="#practice" variant="outline-light">{t('hero.ctaSecondary')}</Button>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div className="hero__visual" style={{ y: visualY }}>
          <motion.div
            className="hero__halo"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={play ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 2.2, ease, delay: 0.5 }}
          />
          <motion.div className="hero__stage" ref={stageRef} style={{ rotateX, rotateY }}>
            <div className="hero__layer hero__layer--back" aria-hidden="true"><span className="hero__plate" /></div>
            <div className="hero__layer hero__layer--frame"><CourtFrame play={play} /></div>
            <div className="hero__layer hero__layer--mark">
              <motion.div
                className="hero__pediment-mark"
                initial={{ opacity: 0, y: 8 }}
                animate={play ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, ease, delay: 1.3 }}
                aria-hidden="true"
              >
                <Scales />
              </motion.div>
            </div>
            <div className="hero__layer hero__layer--portrait">
              <motion.div className="hero__shadow" style={{ boxShadow: shadow }} aria-hidden="true" />
              <MaskImage
                className="hero__portrait"
                src="/img/portrait.webp"
                alt={t('hero.portraitAlt')}
                width={1000}
                height={1334}
                eager
                parallax={0}
                position="50% 16%"
                play={play}
              />
              <motion.div
                className="hero__glare"
                style={{ background: glare }}
                initial={{ opacity: 0 }}
                animate={play ? { opacity: 1 } : {}}
                transition={{ duration: 1.2, delay: 1.2 }}
                aria-hidden="true"
              />
            </div>
            <div className="hero__layer hero__layer--seal">
              <motion.div
                className="seal"
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.6, rotate: -60 }}
                animate={play ? { opacity: 1, scale: 1, rotate: 0 } : {}}
                transition={{ duration: 1.4, ease, delay: 1.6 }}
              >
                <svg viewBox="0 0 200 200" className="seal__ring">
                  <defs><path id="seal-path" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" /></defs>
                  {/* Devanagari must not be spaced letter by letter (it breaks the
                      conjuncts), so the Hindi phrase is repeated and scaled as a whole. */}
                  <text>
                    {hindi
                      ? <textPath href="#seal-path" textLength="472" lengthAdjust="spacingAndGlyphs">{t('hero.seal') + t('hero.seal')}</textPath>
                      : <textPath href="#seal-path" textLength="472" lengthAdjust="spacing">{t('hero.seal')}</textPath>}
                  </text>
                </svg>
                <span className="seal__num">30</span>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <motion.button
        type="button"
        className="hero__scroll"
        onClick={() => goTo('about')}
        initial={{ opacity: 0 }}
        animate={play ? { opacity: 1 } : {}}
        transition={{ duration: 1, delay: 2.2 }}
      >
        <span className="hero__scroll-text">{t('hero.scroll')}</span>
        <span className="hero__scroll-line" aria-hidden="true" />
      </motion.button>

      <motion.dl
        className="hero__meta"
        variants={stagger(0.1, 1.5)}
        initial="hidden"
        animate={play ? 'show' : 'hidden'}
      >
        <div className="container hero__meta-row">
          {t('hero.meta').map(([k2, v]) => (
            <motion.div key={k2} variants={fadeUp}>
              <dt>{k2}</dt>
              <dd>{v}</dd>
            </motion.div>
          ))}
        </div>
      </motion.dl>
    </section>
  );
}
