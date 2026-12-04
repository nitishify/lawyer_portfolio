import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { PROFILE } from '../content';
import { useT } from '../site';
import { easeInOut, fadeUp } from '../motion/variants';
import { Counter, Reveal, SplitText, Stagger } from './primitives';
import { Ornament } from './Emblem';

/* "Thirty years at the Bar": a framed photograph beside the figures that
   are on public record. The frame opens from the right, the photograph
   drifts with the scroll. */
export default function PhotoBand() {
  const ref = useRef(null);
  const t = useT();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-6%', '6%']);
  const imgScale = useTransform(scrollYProgress, [0, 0.5], reduce ? [1, 1] : [1.18, 1.04]);

  return (
    <section className="band" ref={ref} data-tone="dark" aria-label={t('band.aria')}>
      <div className="band__pillars" aria-hidden="true" />
      <div className="container band__grid">
        <div className="band__copy">
          <Reveal as="p" className="eyebrow eyebrow--light">{t('band.eyebrow')}</Reveal>
          <SplitText as="p" className="band__title" text={t('band.title')} accent={t('band.accent')} gap={0.1} />
          <Ornament light className="band__ornament" />
          <Reveal as="p" className="band__text" delay={0.2}>
            {t('band.text')}
          </Reveal>
          <Stagger as="dl" className="band__facts" gap={0.12}>
            <motion.div variants={fadeUp}><dd><Counter to={PROFILE.years} /></dd><dt>{t('band.facts')[0]}</dt></motion.div>
            <motion.div variants={fadeUp}><dd>{PROFILE.enrolled}</dd><dt>{t('band.facts')[1]}</dt></motion.div>
            <motion.div variants={fadeUp}><dd>2</dd><dt>{t('band.facts')[2]}</dt></motion.div>
          </Stagger>
        </div>

        <motion.div
          className="band__frame"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.div
            className="band__media"
            variants={{
              hidden: { clipPath: 'inset(0% 0% 0% 100%)' },
              show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.5, ease: easeInOut } }
            }}
          >
            <motion.img
              src="/img/court-exterior.webp"
              width={799}
              height={535}
              alt={t('band.photoAlt')}
              loading="lazy"
              decoding="async"
              style={{ y: imgY, scale: imgScale }}
            />
          </motion.div>
          <motion.span
            className="band__corner"
            aria-hidden="true"
            variants={{ hidden: { opacity: 0, x: 20, y: -20 }, show: { opacity: 1, x: 0, y: 0, transition: { duration: 1.2, delay: 0.9 } } }}
          />
        </motion.div>
      </div>
    </section>
  );
}
