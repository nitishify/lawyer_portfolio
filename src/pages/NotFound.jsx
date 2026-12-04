import { buildPath, useSite } from '../site';
import { useSeo } from '../seo';
import { Button, SplitText, Reveal } from '../components/primitives';
import { Scales } from '../components/Emblem';

export default function NotFound() {
  const { t, lang, pathFor } = useSite();
  useSeo({
    title: t('meta.notFoundTitle'),
    description: t('notFound.text'),
    path: buildPath(lang),
    altPaths: { en: buildPath('en'), hi: buildPath('hi') },
    locale: t('meta.locale')
  });
  return (
    <section className="notfound" data-tone="dark">
      <div className="container notfound__inner">
        <Scales animate className="notfound__mark" />
        <p className="notfound__code">404</p>
        <SplitText as="h1" className="display display--lg" text={t('notFound.title')} play />
        <Reveal as="p" className="notfound__text">{t('notFound.text')}</Reveal>
        <Button href={pathFor('home')} variant="gold" arrow>{t('notFound.home')}</Button>
      </div>
    </section>
  );
}
