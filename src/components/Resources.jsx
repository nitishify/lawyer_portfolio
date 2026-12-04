import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ease } from '../motion/variants';
import { Link, formatDate, readingMinutes, useSite } from '../site';
import { useNav } from './NavContext';
import { Reveal, SectionLabel, SplitText } from './primitives';

const CATS = ['all', 'updates', 'awareness', 'general', 'procedure'];

/* Normalise for search: lower case, no diacritics in Latin text */
const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

export function ArticleCard({ a, featured = false }) {
  const { t, lang, pathFor } = useSite();
  return (
    <motion.article
      layout
      className={`acard${featured ? ' acard--featured' : ''}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.25 } }}
      transition={{ duration: 0.6, ease }}
    >
      <Link to={pathFor('article', a.slug)} className="acard__link">
        <div className="acard__meta">
          <span className="acard__cat">{t(`resources.categories.${a.category}`)}</span>
          <span>{formatDate(a.date, lang)}</span>
          <span>{t('common.minRead', { n: a.minutes })}</span>
        </div>
        {featured && <span className="acard__badge">{t('resources.featured')}</span>}
        <h3 className="acard__title">{a.title}</h3>
        <p className="acard__excerpt">{a.excerpt}</p>
        <span className="acard__more">
          {t('resources.read')}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
        </span>
      </Link>
    </motion.article>
  );
}

export default function Resources() {
  const { t, lang, articles, articleList } = useSite();
  const { goTo } = useNav();
  const [cat, setCat] = useState('all');
  const [query, setQuery] = useState('');

  const all = useMemo(() => articleList.map((m) => ({
    ...m,
    ...articles[m.slug],
    minutes: readingMinutes(articles[m.slug].body, lang)
  })), [articleList, articles, lang]);

  const list = useMemo(() => {
    const q = norm(query.trim());
    return all.filter((a) => (cat === 'all' || a.category === cat)
      && (!q || norm(`${a.title} ${a.excerpt} ${t(`resources.categories.${a.category}`)}`).includes(q)));
  }, [all, cat, query, t]);

  const countOf = (c) => (c === 'all' ? all.length : all.filter((a) => a.category === c).length);
  const showFeatured = cat === 'all' && !query;
  const featured = showFeatured ? list.find((a) => a.featured) : null;
  const rest = featured ? list.filter((a) => a !== featured) : list;

  return (
    <section id="resources" className="resources section" aria-labelledby="resources-title">
      <div className="container">
        <SectionLabel num="07">{t('resources.label')}</SectionLabel>
        <div className="resources__head">
          <SplitText as="h2" className="display display--lg" text={t('resources.heading')} accent={t('resources.accent')} />
          <span id="resources-title" className="sr-only">{t('resources.label')}</span>
          <div>
            <Reveal as="p" className="resources__lede">{t('resources.lede')}</Reveal>
            <Reveal as="p" className="resources__notice" delay={0.1}>{t('resources.notice')}</Reveal>
          </div>
        </div>

        <Reveal className="rtools">
          <div className="rsearch">
            <label htmlFor="rsearch" className="sr-only">{t('resources.searchLabel')}</label>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
            <input
              id="rsearch"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('resources.searchPlaceholder')}
              autoComplete="off"
            />
            <AnimatePresence>
              {query && (
                <motion.button
                  type="button"
                  className="rsearch__clear"
                  onClick={() => setQuery('')}
                  aria-label={t('resources.clear')}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                >
                  ×
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          <LayoutGroup id="rcats">
            <div className="rcats" role="group" aria-label={t('resources.filterLabel')}>
              {CATS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`rcat${cat === c ? ' is-active' : ''}`}
                  aria-pressed={cat === c}
                  onClick={() => setCat(c)}
                >
                  {cat === c && <motion.span layoutId="rcat-pill" className="rcat__pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                  <span className="rcat__label">{c === 'all' ? t('resources.all') : t(`resources.categories.${c}`)}</span>
                  <span className="rcat__count">{countOf(c)}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </Reveal>

        <p className="sr-only" aria-live="polite">{list.length === 1 ? t('resources.countOne') : t('resources.count', { n: list.length })}</p>

        <motion.div layout className="rgrid">
          <AnimatePresence mode="popLayout">
            {featured && <ArticleCard key={`f-${featured.slug}`} a={featured} featured />}
            {rest.map((a) => <ArticleCard key={a.slug} a={a} />)}
            {list.length === 0 && (
              <motion.div
                key="empty"
                className="rempty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <p>{cat === 'updates' && !query ? t('resources.emptyUpdates') : t('resources.empty')}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <Reveal as="p" className="resources__faq">
          <a href="#faq" onClick={(e) => { e.preventDefault(); goTo('faq'); }} className="text-link">{t('resources.faqLink')}</a>
        </Reveal>
      </div>
    </section>
  );
}
