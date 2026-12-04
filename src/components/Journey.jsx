import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { useT } from '../site';
import { ease } from '../motion/variants';
import { Reveal, SectionLabel, SplitText } from './primitives';
import UiIcon from './UiIcon';

const ICONS = ['scroll', 'court', 'docs', 'calendar', 'cap', 'badge'];

const item = (side) => ({
  hidden: { opacity: 0, x: side * 60 },
  show: { opacity: 1, x: 0, transition: { duration: 1.1, ease } }
});
const dot = {
  hidden: { scale: 0 },
  show: { scale: 1, transition: { duration: 0.6, ease, delay: 0.3 } }
};

export default function Journey() {
  const t = useT();
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 55%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <section id="journey" className="journey section" aria-labelledby="journey-title">
      <div className="container">
        <SectionLabel num="03">{t('journey.label')}</SectionLabel>
        <div className="journey__head">
          <SplitText as="h2" className="display display--lg" text={t('journey.heading')} accent={t('journey.accent')} />
          <span id="journey-title" className="sr-only">{t('journey.label')}</span>
          <Reveal as="p" className="journey__lede">
            {t('journey.lede')}
          </Reveal>
        </div>

        <div className="timeline" ref={listRef}>
          <span className="timeline__track" aria-hidden="true">
            <motion.span className="timeline__fill" style={{ scaleY: progress }} />
          </span>
          <ol className="timeline__list">
            {t('journey.items').map((it, i) => {
              const side = i % 2 === 0 ? -1 : 1;
              return (
                <motion.li
                  key={i}
                  className={`tl${it.placeholder ? ' tl--placeholder' : ''}${i % 2 ? ' tl--right' : ''}`}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.5 }}
                >
                  <motion.span className="tl__dot" variants={dot} aria-hidden="true" />
                  <motion.p className={`tl__year${it.label ? ' tl__year--label' : ''}`} variants={item(side)}>
                    {it.label ? <span className="tl__tag">{it.year}</span> : it.year}
                  </motion.p>
                  <motion.div className="tl__body" variants={item(-side)}>
                    <span className="tl__icon" aria-hidden="true"><UiIcon name={ICONS[i % ICONS.length]} /></span>
                    <div>
                      <h3>{it.title}</h3>
                      <p>{it.text}</p>
                    </div>
                  </motion.div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
