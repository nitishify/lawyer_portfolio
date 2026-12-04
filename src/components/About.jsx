import { motion } from 'motion/react';
import { PROFILE } from '../content';
import { fadeUp } from '../motion/variants';
import { useT } from '../site';
import { Counter, GoldRule, MaskImage, Parallax, Reveal, SectionLabel, SplitText, Stagger } from './primitives';
import { Scales } from './Emblem';

const lines = (s) => s.split('\n').flatMap((l, i) => (i ? [<br key={i} />, l] : [l]));

/* Detailed advocate profile: introduction, background, a verified
   professional record (with marked placeholders), philosophy and figures. */
export default function About() {
  const t = useT();
  const stats = t('about.stats');

  return (
    <section id="about" className="intro section" aria-labelledby="about-title">
      <div className="container">
        <SectionLabel num="01">{t('about.label')}</SectionLabel>

        <SplitText as="h2" className="display display--lg intro__title" text={t('about.heading')} accent={t('about.accent')} gap={0.08} />
        <span id="about-title" className="sr-only">{t('about.label')}</span>

        <div className="intro__grid">
          <div className="intro__media">
            <MaskImage
              className="intro__photo"
              src="/img/chambers-thought.webp"
              alt={t('about.photoAlt')}
              width={725}
              height={790}
              parallax={0.07}
            />
            <Parallax speed={0.18} className="intro__stamp">
              <span>{t('about.stamp')}</span>
              <strong>{PROFILE.enrolled}</strong>
            </Parallax>
          </div>

          <div className="intro__text">
            <Reveal as="p" className="lead">{t('about.lead')}</Reveal>
            {t('about.paras').map((p, i) => (
              <Reveal as="p" key={p} className="intro__para" delay={0.1 * (i + 1)}>{p}</Reveal>
            ))}

            <div className="dossier">
              <Reveal as="h3" className="dossier__title">
                <Scales className="dossier__mark" />
                {t('about.dossierTitle')}
              </Reveal>
              <Stagger as="dl" className="dossier__list" gap={0.06} amount={0.1}>
                {t('about.dossier').map((d) => (
                  <motion.div key={d.k} className={`dossier__row${d.pending ? ' is-pending' : ''}`} variants={fadeUp}>
                    <dt>{d.k}</dt>
                    <dd>{d.pending ? <span className="pending">{d.v}</span> : d.v}</dd>
                  </motion.div>
                ))}
              </Stagger>
            </div>

            <GoldRule className="intro__rule" />
            <Stagger className="intro__cols" gap={0.15}>
              <motion.div variants={fadeUp}>
                <h3 className="minor"><i>i.</i> {t('about.philosophyTitle')}</h3>
                <p>{t('about.philosophyText')}</p>
              </motion.div>
              <motion.div variants={fadeUp}>
                <h3 className="minor"><i>ii.</i> {t('about.approachTitle')}</h3>
                <p>{t('about.approachText')}</p>
              </motion.div>
            </Stagger>
          </div>
        </div>

        <Stagger as="dl" className="stats" gap={0.12}>
          <motion.div className="stat" variants={fadeUp}>
            <dt>{stats.years}</dt>
            <dd><Counter to={PROFILE.years} /></dd>
          </motion.div>
          <motion.div className="stat" variants={fadeUp}>
            <dt>{stats.enrolled}</dt>
            <dd><Counter from={1960} to={PROFILE.enrolled} /></dd>
          </motion.div>
          <motion.div className="stat" variants={fadeUp}>
            <dt>{stats.registered}</dt>
            <dd className="stat__text">{lines(stats.registeredValue)}</dd>
          </motion.div>
          <motion.div className="stat" variants={fadeUp}>
            <dt>{stats.languages}</dt>
            <dd className="stat__text">{lines(stats.languagesValue)}</dd>
          </motion.div>
        </Stagger>
      </div>
    </section>
  );
}
