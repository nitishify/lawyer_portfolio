import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ease, fadeUp } from '../motion/variants';
import { useT } from '../site';
import { Button, Reveal, SectionLabel, SplitText, Stagger } from './primitives';
import { Scales } from './Emblem';

/* Accordion of general questions; one answer open at a time */
export default function Faq() {
  const t = useT();
  const items = t('faq.items');
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="faq section" aria-labelledby="faq-title">
      <div className="container faq__grid">
        <div className="faq__aside">
          <SectionLabel num="08">{t('faq.label')}</SectionLabel>
          <SplitText as="h2" className="display display--lg" text={t('faq.heading')} accent={t('faq.accent')} />
          <span id="faq-title" className="sr-only">{t('faq.label')}</span>
          <Reveal as="p" className="faq__lede">{t('faq.lede')}</Reveal>
          <Reveal className="faq__card" delay={0.1}>
            <span className="faq__card-mark" aria-hidden="true"><Scales /></span>
            <p className="faq__card-title">{t('article.ctaTitle')}</p>
            <p className="faq__card-text">{t('article.ctaText')}</p>
            <Button href="#contact" variant="wine" arrow>{t('article.ctaButton')}</Button>
          </Reveal>
        </div>

        <Stagger as="div" className="faq__list" gap={0.07} amount={0.05}>
          {items.map((it, i) => {
            const on = open === i;
            return (
              <motion.div key={i} className={`qa${on ? ' is-open' : ''}`} variants={fadeUp}>
                <h3 className="qa__h">
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    className="qa__q"
                    aria-expanded={on}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(on ? -1 : i)}
                  >
                    <span className="qa__num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="qa__text">{it.q}</span>
                    <span className="qa__icon" aria-hidden="true">
                      <span />
                      <motion.span animate={{ rotate: on ? 0 : 90 }} transition={{ duration: 0.4, ease }} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      id={`faq-a-${i}`}
                      role="region"
                      aria-labelledby={`faq-q-${i}`}
                      className="qa__a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1, transition: { height: { duration: 0.55, ease }, opacity: { duration: 0.4, delay: 0.1 } } }}
                      exit={{ height: 0, opacity: 0, transition: { height: { duration: 0.4, ease }, opacity: { duration: 0.2 } } }}
                    >
                      <p>{it.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
