import { useMemo } from 'react';
import { motion } from 'motion/react';
import { ease, fadeUp, stagger } from '../motion/variants';
import { Link, buildPath, formatDate, readingMinutes, useSite } from '../site';
import { useSeo } from '../seo';
import { ArticleCard } from '../components/Resources';
import { Button, Reveal } from '../components/primitives';
import { Scales } from '../components/Emblem';

function Block({ b, id }) {
  if (b.h) return <h2 id={id}>{b.h}</h2>;
  if (b.ul) return <ul>{b.ul.map((x) => <li key={x}>{x}</li>)}</ul>;
  if (b.ol) return <ol>{b.ol.map((x) => <li key={x}>{x}</li>)}</ol>;
  return <p>{b.p}</p>;
}

/* Individual article: editorial header on burgundy, reading column on
   ivory, a general-information notice and related articles. */
export default function ArticlePage({ slug }) {
  const { t, lang, articles, articleList, pathFor } = useSite();
  const meta = articleList.find((a) => a.slug === slug);
  const art = articles[slug];
  const minutes = readingMinutes(art.body, lang);
  const catLabel = t(`resources.categories.${meta.category}`);

  const related = useMemo(() => {
    const others = articleList.filter((a) => a.slug !== slug);
    const ordered = [...others.filter((a) => a.category === meta.category), ...others.filter((a) => a.category !== meta.category)];
    return ordered.slice(0, 3).map((a) => ({ ...a, ...articles[a.slug], minutes: readingMinutes(articles[a.slug].body, lang) }));
  }, [articleList, articles, slug, meta.category, lang]);

  const jsonLd = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: art.title,
    description: art.excerpt,
    datePublished: meta.date,
    inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
    articleSection: catLabel,
    publisher: { '@type': 'Person', name: t('common.fullName') }
  }), [art, meta.date, lang, catLabel, t]);

  useSeo({
    title: `${art.title} | ${t('meta.articleSuffix')}`,
    description: art.excerpt,
    path: buildPath(lang, 'article', slug),
    altPaths: { en: buildPath('en', 'article', slug), hi: buildPath('hi', 'article', slug) },
    locale: t('meta.locale'),
    type: 'article',
    jsonLd
  });

  const resourcesHref = `${pathFor('home')}`;
  const sections = art.body.filter((b) => b.h).map((b) => b.h);

  return (
    <article className="article" aria-labelledby="article-title">
      <header className="article__hero" data-tone="dark">
        <div className="article__bg" aria-hidden="true"><Scales className="article__watermark" /></div>
        <motion.div className="container article__head" variants={stagger(0.1, 0.15)} initial="hidden" animate="show" key={slug + lang}>
          <motion.nav className="crumbs" aria-label="Breadcrumb" variants={fadeUp}>
            <ol>
              <li><Link to={pathFor('home')}>{t('article.home')}</Link></li>
              <li><Link to={resourcesHref} hash="#resources">{t('article.resources')}</Link></li>
              <li aria-current="page">{catLabel}</li>
            </ol>
          </motion.nav>
          <motion.p className="article__cat" variants={fadeUp}>{catLabel}</motion.p>
          <motion.h1 id="article-title" className="article__title" variants={fadeUp}>{art.title}</motion.h1>
          <motion.p className="article__excerpt" variants={fadeUp}>{art.excerpt}</motion.p>
          <motion.dl className="article__meta" variants={fadeUp}>
            <div><dt>{t('common.published')}</dt><dd><time dateTime={meta.date}>{formatDate(meta.date, lang)}</time></dd></div>
            <div><dt>{t('common.category')}</dt><dd>{catLabel}</dd></div>
            <div><dt>{t('common.readingTime')}</dt><dd>{t('common.minRead', { n: minutes })}</dd></div>
          </motion.dl>
        </motion.div>
      </header>

      <div className="article__wrap container">
        <aside className="article__side">
          {sections.length > 0 && (
            <Reveal className="toc">
              <p className="toc__title">{t('article.toc')}</p>
              <ul>{sections.map((s, i) => (
                <li key={s}><a href={`#sec-${i}`} onClick={(e) => { e.preventDefault(); const el = document.getElementById(`sec-${i}`); el && window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' }); }}>{s}</a></li>
              ))}</ul>
            </Reveal>
          )}
          <Link to={resourcesHref} hash="#resources" className="text-link article__back">← {t('article.back')}</Link>
        </aside>

        <motion.div
          className="prose"
          key={slug + lang}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.35 }}
        >
          {art.body.map((b, i) => <Block key={i} b={b} id={b.h ? `sec-${art.body.slice(0, i).filter((x) => x.h).length}` : undefined} />)}

          <aside className="notice" role="note">
            <p className="notice__title">{t('article.noticeTitle')}</p>
            <p>{t('article.noticeText')}</p>
          </aside>

          <div className="article__cta">
            <div>
              <p className="article__cta-title">{t('article.ctaTitle')}</p>
              <p>{t('article.ctaText')}</p>
            </div>
            <Button href="#contact" variant="wine" arrow>{t('article.ctaButton')}</Button>
          </div>
        </motion.div>
      </div>

      <section className="related" aria-labelledby="related-title">
        <div className="container">
          <Reveal as="h2" id="related-title" className="related__title">{t('article.related')}</Reveal>
          <div className="rgrid rgrid--related">
            {related.map((a) => <ArticleCard key={a.slug} a={a} />)}
          </div>
        </div>
      </section>
    </article>
  );
}
