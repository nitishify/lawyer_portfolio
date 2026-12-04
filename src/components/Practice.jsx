import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ease, fadeUp, stagger } from '../motion/variants';
import { useT } from '../site';
import { LegalIcon } from './Icons';
import { Button, OpeningSection, Reveal, SectionLabel, SplitText } from './primitives';

const row = {
  hidden: { opacity: 0, y: 50 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease } }
};

/* Full description of one practice field */
function Detail({ area, index, t, compact = false }) {
  return (
    <motion.div
      className={`pdetail${compact ? ' pdetail--compact' : ''}`}
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, y: -16, transition: { duration: 0.25 } }}
      variants={stagger(0.07)}
    >
      {!compact && (
        <motion.div className="pdetail__head" variants={fadeUp}>
          <LegalIcon name={area.key} className="pdetail__icon" />
          <div>
            <span className="pdetail__kind">{String(index + 1).padStart(2, '0')} · {area.kind}</span>
            <h3 className="pdetail__title">{area.title}</h3>
          </div>
        </motion.div>
      )}
      <motion.p className="pdetail__summary" variants={fadeUp}>{area.summary}</motion.p>
      <div className="pdetail__cols">
        <motion.div variants={fadeUp}>
          <h4 className="pdetail__h">{t('practice.subjectsTitle')}</h4>
          <ul className="pdetail__subjects">
            {area.subjects.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </motion.div>
        <motion.div variants={fadeUp}>
          <h4 className="pdetail__h">{t('practice.processTitle')}</h4>
          <ol className="pdetail__steps">
            {area.process.map((s, i) => <li key={s}><span>{i + 1}</span>{s}</li>)}
          </ol>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function Practice() {
  const t = useT();
  const areas = t('practice.areas');
  const [active, setActive] = useState(0);
  const current = areas[active];

  return (
    <OpeningSection id="practice" className="practice section" labelledBy="practice-title">
      <div className="practice__inner" data-tone="dark">
        <div className="container">
          <SectionLabel num="02" light>{t('practice.label')}</SectionLabel>

          <div className="practice__head">
            <SplitText as="h2" className="display display--lg" text={t('practice.heading')} accent={t('practice.accent')} />
            <span id="practice-title" className="sr-only">{t('practice.label')}</span>
            <Reveal as="p" className="practice__lede">{t('practice.lede')}</Reveal>
          </div>

          <div className="practice__grid">
            <motion.ol
              className="practice__list"
              variants={stagger(0.12)}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
            >
              {areas.map((p, i) => {
                const on = active === i;
                return (
                  <motion.li key={p.key} className={`prow${on ? ' is-active' : ''}`} variants={row}>
                    <button
                      type="button"
                      className="prow__btn"
                      aria-expanded={on}
                      aria-controls={`practice-detail-${p.key}`}
                      onClick={() => setActive(i)}
                      onMouseEnter={(e) => { if (e.nativeEvent.pointerType !== 'touch' && window.matchMedia('(min-width: 1101px)').matches) setActive(i); }}
                      data-cursor
                    >
                      <span className="prow__num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="prow__body">
                        <span className="prow__kind">{p.kind}</span>
                        <span className="prow__title">{p.title}</span>
                      </span>
                      <motion.span className="prow__icon-m" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.6 }}>
                        <LegalIcon name={p.key} />
                      </motion.span>
                      <motion.span className="prow__chev" aria-hidden="true" animate={{ rotate: on ? 45 : 0 }} transition={{ duration: 0.4, ease }}>+</motion.span>
                    </button>
                    {/* Inline details on smaller screens */}
                    <AnimatePresence initial={false}>
                      {on && (
                        <motion.div
                          id={`practice-detail-${p.key}`}
                          className="prow__panel"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1, transition: { duration: 0.6, ease } }}
                          exit={{ height: 0, opacity: 0, transition: { duration: 0.4, ease } }}
                        >
                          <Detail area={p} index={i} t={t} compact />
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <span className="prow__line" aria-hidden="true" />
                  </motion.li>
                );
              })}
            </motion.ol>

            <div className="practice__showcase">
              <div className="pshow" aria-live="polite">
                <AnimatePresence mode="wait">
                  <Detail key={current.key} area={current} index={active} t={t} />
                </AnimatePresence>
              </div>
            </div>
          </div>

          <Reveal className="practice__foot">
            <p>{t('practice.note')}</p>
            <Button href="#contact" variant="outline-light" arrow>{t('practice.consult')}</Button>
          </Reveal>
        </div>
      </div>
    </OpeningSection>
  );
}
