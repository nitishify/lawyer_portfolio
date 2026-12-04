import { motion } from 'motion/react';
import { SITE, chamberFor } from '../config';
import { fadeUp } from '../motion/variants';
import { useSite } from '../site';
import { Scales } from './Emblem';
import ContactForm from './ContactForm';
import UiIcon from './UiIcon';
import { Button, OpeningSection, Reveal, SectionLabel, SplitText, Stagger } from './primitives';

export const telHref = () => `tel:${SITE.phone.replace(/[^\d+]/g, '')}`;
export const waHref = (text) => `https://wa.me/${SITE.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

function Pending({ children }) {
  return <span className="pending">{children}</span>;
}

export default function Contact() {
  const { t, lang } = useSite();
  const L = t('contact.labels');
  const chamber = chamberFor(lang);

  const rows = [
    { k: L.advocate, icon: 'user', v: t('common.fullName') },
    { k: L.chamber, icon: 'chamber', v: chamber || <Pending>{t('common.toBeConfirmed')}</Pending> },
    { k: L.phone, icon: 'phone', v: SITE.phone ? <a href={telHref()}>{SITE.phoneDisplay || SITE.phone}</a> : <Pending>{t('common.pending')}</Pending> },
    { k: L.email, icon: 'mail', v: SITE.email ? <a href={`mailto:${SITE.email}`}>{SITE.email}</a> : <Pending>{t('common.pending')}</Pending> },
    { k: L.court, icon: 'court', v: `${t('common.court')}, ${t('common.state')}` },
    { k: L.languages, icon: 'languages', v: t('common.languages') }
  ];
  const hasActions = SITE.phone || SITE.email || SITE.whatsapp;
  const mapQuery = SITE.mapQuery || 'Civil Court, Arrah, Bhojpur, Bihar';

  return (
    <OpeningSection id="contact" className="contact section" labelledBy="contact-title">
      <div className="contact__inner" data-tone="dark">
        <div className="container">
          <SectionLabel num="10" light>{t('contact.label')}</SectionLabel>
          <div className="contact__head">
            <div>
              <SplitText as="h2" className="display display--lg contact__title" text={t('contact.heading')} accent={t('contact.accent')} />
              <Reveal className="cseal" aria-hidden="true">
                <svg viewBox="0 0 200 200" className="cseal__ring">
                  <defs><path id="cseal-path" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
                  <circle cx="100" cy="100" r="96" className="cseal__outer" />
                  <circle cx="100" cy="100" r="64" className="cseal__inner" />
                  <text><textPath href="#cseal-path" textLength="500" lengthAdjust={lang === 'hi' ? 'spacingAndGlyphs' : 'spacing'}>{t('contact.seal')}</textPath></text>
                </svg>
                <span className="cseal__mark"><Scales /></span>
              </Reveal>
            </div>
            <div className="contact__intro">
              <Reveal as="p" className="contact__lede">{t('contact.lede')}</Reveal>
              <Reveal as="p" className="contact__steps-title">{t('contact.stepsTitle')}</Reveal>
              <Stagger as="ol" className="csteps" gap={0.12}>
                {t('contact.steps').map((s, i) => (
                  <motion.li key={s.title} className="cstep" variants={fadeUp}>
                    <span className="cstep__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <p className="cstep__title">{s.title}</p>
                      <p className="cstep__text">{s.text}</p>
                    </div>
                  </motion.li>
                ))}
              </Stagger>
            </div>
          </div>
          <span id="contact-title" className="sr-only">{t('contact.label')}</span>

          <div className="contact__grid">
            <div className="contact__info">
              <Stagger as="dl" className="info" gap={0.08}>
                {rows.map((r) => (
                  <motion.div key={r.k} variants={fadeUp}>
                    <span className="info__icon"><UiIcon name={r.icon} /></span>
                    <dt>{r.k}</dt>
                    <dd>{r.v}</dd>
                  </motion.div>
                ))}
              </Stagger>

              {hasActions && (
                <Reveal className="contact__actions">
                  {SITE.phone && <Button href={telHref()} variant="gold"><UiIcon name="phone" />{t('contact.call')}</Button>}
                  {SITE.whatsapp && <Button href={waHref(t('contact.waText'))} variant="outline-light" external><UiIcon name="whatsapp" />{t('contact.whatsapp')}</Button>}
                  {SITE.email && <Button href={`mailto:${SITE.email}`} variant="outline-light"><UiIcon name="mail" />{t('contact.write')}</Button>}
                </Reveal>
              )}

              <Reveal as="p" className="contact__note">{t('contact.appointmentNote')}</Reveal>

              <Reveal className="map">
                <iframe
                  title={t('contact.mapTitle')}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
                />
                <div className="map__bar">
                  <p className="map__caption"><UiIcon name="pin" />{chamber || t('contact.mapCaption')}</p>
                  <a className="map__open" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`} target="_blank" rel="noopener noreferrer">
                    {t('contact.mapOpen')}<UiIcon name="external" />
                  </a>
                </div>
              </Reveal>
            </div>

            <ContactForm />
          </div>
        </div>
      </div>
    </OpeningSection>
  );
}
