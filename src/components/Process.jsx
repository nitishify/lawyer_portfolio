import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ease, fadeUp } from '../motion/variants';
import { useT } from '../site';
import { OpeningSection, Reveal, SectionLabel, SplitText, Stagger } from './primitives';

const ICONS = [
  'M12 34c0-7 5-12 12-12s12 5 12 12M24 22a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z', // person
  'M20 30a10 10 0 1 1 0-20 10 10 0 0 1 0 20ZM27 27l11 11', // magnifier
  'M14 6h14l8 8v28H14V6ZM28 6v8h8M19 22h12M19 28h12M19 34h7', // document
  'M24 6v32M14 40h20M8 12h32M8 12l-5 13h10L8 12ZM40 12l-5 13h10l-5-13Z', // scales
  'M10 40h28M14 40V20M22 40V20M30 40V20M38 40V20M8 20h32L24 8 8 20Z', // court
  'M8 24a16 16 0 1 0 5-11.6M8 8v6h6M24 16v9l6 4' // follow-up
];

/* The general journey of a legal matter: a timeline whose gold line fills
   with the scroll, lighting each stage as it is reached. */
export default function Process() {
  const t = useT();
  const steps = t('process.steps');
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.001 });
  const [reached, setReached] = useState(reduce ? steps.length : 0);
  useMotionValueEvent(progress, 'change', (v) => {
    if (!reduce) setReached(Math.min(steps.length, Math.floor(v * steps.length + 0.35)));
  });

  return (
    <OpeningSection id="process" className="process section" labelledBy="process-title">
      <div className="process__inner" data-tone="dark">
        <div className="container">
          <SectionLabel num="06" light>{t('process.label')}</SectionLabel>
          <div className="process__head">
            <SplitText as="h2" className="display display--lg" text={t('process.heading')} accent={t('process.accent')} />
            <span id="process-title" className="sr-only">{t('process.label')}</span>
            <Reveal as="p" className="process__lede">{t('process.lede')}</Reveal>
          </div>

          <div className="steps" ref={ref}>
            <span className="steps__track" aria-hidden="true">
              <motion.span className="steps__fill steps__fill--x" style={{ scaleX: reduce ? 1 : progress }} />
              <motion.span className="steps__fill steps__fill--y" style={{ scaleY: reduce ? 1 : progress }} />
            </span>
            <Stagger as="ol" className="steps__list" gap={0.12} amount={0.15}>
              {steps.map((s, i) => (
                <motion.li key={i} className={`step${i < reached ? ' is-reached' : ''}`} variants={fadeUp}>
                  <span className="step__node" aria-hidden="true">
                    <motion.span
                      className="step__dot"
                      animate={{ scale: i < reached ? 1 : 0.55 }}
                      transition={{ duration: 0.5, ease }}
                    />
                  </span>
                  <span className="step__num">{String(i + 1).padStart(2, '0')}</span>
                  <svg className="step__icon icon" viewBox="0 0 48 48" aria-hidden="true"><path d={ICONS[i]} /></svg>
                  <h3 className="step__title">{s.title}</h3>
                  <p className="step__text">{s.text}</p>
                </motion.li>
              ))}
            </Stagger>
          </div>

          <Reveal as="p" className="process__note">
            <span aria-hidden="true">※</span> {t('process.note')}
          </Reveal>
        </div>
      </div>
    </OpeningSection>
  );
}
