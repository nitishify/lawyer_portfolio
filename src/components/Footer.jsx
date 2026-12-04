import { motion } from 'motion/react';
import { SITE, chamberFor } from '../config';
import { ease, stagger } from '../motion/variants';
import { Link, useSite } from '../site';
import { useNav } from './NavContext';
import { telHref, waHref } from './Contact';
import { Ornament, Scales } from './Emblem';
import UiIcon from './UiIcon';

const letter = {
  hidden: { y: '100%' },
  show: { y: '0%', transition: { duration: 1, ease } }
};

/* Latin names are revealed letter by letter; Devanagari word by word so
   that conjuncts and vowel signs stay joined. */
function NameReveal({ name, lang }) {
  const parts = lang === 'hi' ? name.split(' ').flatMap((w, i) => (i ? [' ', w] : [w])) : name.split('');
  const lastStart = lang === 'hi' ? parts.length - 1 : name.lastIndexOf(' ') + 1;
  return (
    <motion.p
      key={name}
      className="footer__name"
      aria-label={name}
      variants={stagger(lang === 'hi' ? 0.12 : 0.035)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
    >
      {parts.map((c, i) => (c === ' '
        ? <span className="footer__space" key={i} aria-hidden="true" />
        : (
          <span className="footer__mask" key={i} aria-hidden="true">
            <motion.span variants={letter} className={i >= lastStart ? 'is-accent' : ''}>{c}</motion.span>
          </span>
        )))}
    </motion.p>
  );
}

export default function Footer({ onOpenDisclaimer }) {
  const { goTo } = useNav();
  const { t, lang, pathFor, articleList, articles } = useSite();
  const socials = Object.entries(SITE.social || {}).filter(([, u]) => u);
  const go = (e, id) => { e.preventDefault(); goTo(id); };

  return (
    <footer className="footer" data-tone="dark">
      <div className="footer__glow" aria-hidden="true" />
      <Scales className="footer__watermark" />
      <div className="container">
        <div className="footer__top">
          <a href={pathFor('home')} className="footer__brand" onClick={(e) => go(e, 'top')}>
            <span className="footer__mark" aria-hidden="true"><Scales /></span>
            <span>
              <span className="footer__brand-name">{t('common.fullName')}</span>
              <span className="footer__tagline">{t('footer.tagline')}</span>
            </span>
          </a>
          <button type="button" className="footer__totop" onClick={() => goTo('top')}>
            <span>{t('footer.top')}</span>
            <span className="footer__totop-ring"><UiIcon name="up" /></span>
          </button>
        </div>

        <Ornament light className="footer__ornament" />

        <div className="footer__grid">
          <div>
            <p className="footer__label">{t('footer.advocate')}</p>
            <p className="footer__about">{t('footer.about')}</p>
            <ul className="footer__facts">
              <li><UiIcon name="court" />{t('common.court')}</li>
              <li><UiIcon name="chamber" />{t('common.barCouncil')}</li>
              <li><UiIcon name="languages" />{t('common.languages')}</li>
            </ul>
          </div>
          <nav aria-label={t('footer.navigate')}>
            <p className="footer__label">{t('footer.navigate')}</p>
            <ul className="footer__nav">
              {t('nav').map((n) => (
                <li key={n.id}>
                  <a href={n.id === 'top' ? pathFor('home') : `${pathFor('home')}#${n.id}`} onClick={(e) => go(e, n.id)}>
                    <UiIcon name="arrow" className="footer__arrow" />{n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="footer__label">{t('footer.resources')}</p>
            <ul className="footer__links">
              {articleList.slice(0, 4).map((a) => (
                <li key={a.slug}>
                  <Link to={pathFor('article', a.slug)}><UiIcon name="arrow" className="footer__arrow" />{articles[a.slug].title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="footer__label">{t('footer.contact')}</p>
            <ul className="footer__contact">
              <li>
                <span className="footer__ci"><UiIcon name="phone" /></span>
                {SITE.phone ? <a href={telHref()}>{SITE.phoneDisplay || SITE.phone}</a> : <span className="pending">{t('footer.phonePending')}</span>}
              </li>
              <li>
                <span className="footer__ci"><UiIcon name="mail" /></span>
                {SITE.email ? <a href={`mailto:${SITE.email}`}>{SITE.email}</a> : <span className="pending">{t('footer.emailPending')}</span>}
              </li>
              {SITE.whatsapp && (
                <li>
                  <span className="footer__ci"><UiIcon name="whatsapp" /></span>
                  <a href={waHref(t('contact.waText'))} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                </li>
              )}
              <li>
                <span className="footer__ci"><UiIcon name="pin" /></span>
                <span>{chamberFor(lang) || `${t('common.court')}, ${t('common.state')}`}</span>
              </li>
            </ul>
            {socials.length > 0 && (
              <ul className="footer__social">
                {socials.map(([k, u]) => <li key={k}><a href={u} target="_blank" rel="noopener">{k[0].toUpperCase() + k.slice(1)}</a></li>)}
              </ul>
            )}
          </div>
        </div>

        <NameReveal name={t('common.name')} lang={lang} />

        <div className="footer__disclaimer">
          <p><strong>{t('footer.disclaimerLead')}</strong> {t('footer.disclaimer')}</p>
        </div>

        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} {t('common.fullName')}. {t('footer.rights')}</p>
          <button type="button" className="text-link" onClick={onOpenDisclaimer}>{t('footer.viewDisclaimer')}</button>
        </div>
      </div>
    </footer>
  );
}
