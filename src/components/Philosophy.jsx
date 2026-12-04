import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MaskImage, OpeningSection, Reveal, SectionLabel } from './primitives';
import { useT } from '../site';


/* Each word brightens as the reader scrolls through the statement */
function Word({ children, range, progress, accent }) {
  const reduce = useReducedMotion();
  const opacity = useTransform(progress, range, reduce ? [1, 1] : [0.14, 1]);
  return (
    <span className={`pword${accent ? ' is-accent' : ''}`}>
      <motion.span style={{ opacity }}>{children}</motion.span>{' '}
    </span>
  );
}

export default function Philosophy() {
  const t = useT();
  const STATEMENT = t('philosophy.statement');
  const ACCENT = t('philosophy.accent');
  const textRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: textRef, offset: ['start 85%', 'end 45%'] });
  const words = STATEMENT.split(' ');

  return (
    <OpeningSection id="philosophy" className="philosophy section" labelledBy="philosophy-title">
      <div className="philosophy__inner" data-tone="dark">
        <div className="container philosophy__grid">
          <div className="philosophy__media">
            <MaskImage
              className="philosophy__photo"
              src="/img/courtroom.webp"
              alt={t('philosophy.photoAlt')}
              width={449}
              height={476}
              parallax={0.06}
              position="50% 25%"
            />
          </div>

          <div className="philosophy__body">
            <SectionLabel num="04" light><span id="philosophy-title">{t('philosophy.label')}</span></SectionLabel>
            <p className="philosophy__text" ref={textRef}>
              <span className="sr-only">{STATEMENT}</span>
              <span aria-hidden="true" key={STATEMENT}>
                {words.map((w, i) => (
                  <Word
                    key={i}
                    progress={scrollYProgress}
                    range={[i / words.length, (i + 1) / words.length]}
                    accent={ACCENT.includes(w)}
                  >
                    {w}
                  </Word>
                ))}
              </span>
            </p>
            <Reveal className="philosophy__foot">
              <span className="philosophy__rule" />
              <p>{t('philosophy.foot')}</p>
            </Reveal>
          </div>
        </div>
      </div>
    </OpeningSection>
  );
}
