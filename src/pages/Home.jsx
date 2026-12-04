import { useEffect, useMemo } from 'react';
import { SITE } from '../config';
import { buildPath, useSite } from '../site';
import { useSeo } from '../seo';
import { jump } from '../components/NavContext';
import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import About from '../components/About';
import Practice from '../components/Practice';
import PhotoBand from '../components/PhotoBand';
import Journey from '../components/Journey';
import Philosophy from '../components/Philosophy';
import Principles from '../components/Principles';
import Process from '../components/Process';
import Resources from '../components/Resources';
import Faq from '../components/Faq';
import Gallery from '../components/Gallery';
import Contact from '../components/Contact';

export default function Home({ ready }) {
  const { t, lang, hash, route } = useSite();

  // Structured data: verified facts only
  const jsonLd = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: t('common.name'),
    jobTitle: t('common.advocate'),
    knowsLanguage: ['hi', 'en'],
    memberOf: { '@type': 'Organization', name: t('common.barCouncil') },
    workLocation: { '@type': 'Place', name: t('common.court'), address: { '@type': 'PostalAddress', addressLocality: 'Arrah', addressRegion: 'Bihar', addressCountry: 'IN' } },
    ...(SITE.siteUrl ? { url: SITE.siteUrl, image: `${SITE.siteUrl.replace(/\/+$/, '')}/img/portrait.webp` } : {}),
    ...(SITE.phone ? { telephone: SITE.phone } : {}),
    ...(SITE.email ? { email: SITE.email } : {}),
    description: t('meta.homeDescription')
  }), [t]);

  useSeo({
    title: t('meta.homeTitle'),
    description: t('meta.homeDescription'),
    path: buildPath(lang),
    altPaths: { en: buildPath('en'), hi: buildPath('hi') },
    locale: t('meta.locale'),
    jsonLd
  });

  // Arriving from another page with a #section (or /resources): go there
  useEffect(() => {
    const id = hash ? hash.slice(1) : route.section;
    if (!id) return undefined;
    const timer = setTimeout(() => jump(id, false), 80);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Hero ready={ready} />
      <Marquee />
      <About />
      <Practice />
      <PhotoBand />
      <Journey />
      <Philosophy />
      <Principles />
      <Process />
      <Resources />
      <Faq />
      <Gallery />
      <Contact />
    </>
  );
}
