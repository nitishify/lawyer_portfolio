import { motion } from 'motion/react';
import { ease } from '../motion/variants';
import { useT } from '../site';
import { MaskImage, Reveal, SectionLabel, SplitText, Stagger } from './primitives';

const principle = {
  hidden: { opacity: 0, y: 60 },
  show: { opacity: 1, y: 0, transition: { duration: 1.1, ease } }
};

/* "Principles That Guide My Practice" — a way of working, not claims */
export default function Principles() {
  const t = useT();
  return (
    <section id="principles" className="approach section" aria-labelledby="principles-title">
      <div className="container approach__grid">
        <div className="approach__aside">
          <SectionLabel num="05">{t('principles.label')}</SectionLabel>
          <SplitText as="h2" className="display display--lg" text={t('principles.heading')} accent={t('principles.accent')} />
          <span id="principles-title" className="sr-only">{t('principles.label')}</span>
          <Reveal as="p" className="approach__lede">{t('principles.lede')}</Reveal>
          <MaskImage
            className="approach__photo"
            src="/img/preparation.webp"
            alt={t('principles.photoAlt')}
            width={338}
            height={476}
            parallax={0.05}
          />
        </div>

        <Stagger as="ol" className="principles" gap={0.12} amount={0.05}>
          {t('principles.items').map((p) => (
            <motion.li key={p.num} className="principle" variants={principle}>
              <span className="principle__num"><span>{p.num}</span></span>
              <div className="principle__body">
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
              <span className="principle__line" aria-hidden="true" />
            </motion.li>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
