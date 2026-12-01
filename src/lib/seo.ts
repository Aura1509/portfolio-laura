import { demos } from '../data/demos';
import type { Project } from '../data/projects';
import { experience, hero, person, stack } from '../data/site';
import { paths, type Lang } from '../i18n/ui';

export type Page = { url: string; title: string; description: string };

const univalle = { '@type': 'CollegeOrUniversity', name: 'Universidad del Valle', url: 'https://www.univalle.edu.co/' };

export const plain = (s: string) => s.replace(/\[\[(.+?)\]\]/g, '$1');

export const lead = (s: string, min = 120, max = 220) => {
  let out = '';
  for (const part of plain(s).match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) ?? [s]) {
    if (out.length >= min && (out + part).length > max) break;
    out += part;
  }
  return out.trim();
};

const at = (site: URL, path: string) => new URL(path, site).href;

const personNode = (site: URL, lang: Lang) => ({
  '@type': 'Person',
  '@id': at(site, '/#person'),
  name: person.name,
  alternateName: person.fullName,
  jobTitle: experience.jobs[0].role[lang],
  description: plain(hero.lede[lang]),
  url: at(site, '/'),
  image: at(site, '/media/laura/toon/toon-still.webp'),
  email: `mailto:${person.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Cali', addressRegion: 'Valle del Cauca', addressCountry: 'CO' },
  worksFor: univalle,
  alumniOf: univalle,
  knowsAbout: stack.groups.flatMap((g) => g.items.map(([name]) => name)),
  knowsLanguage: [
    { '@type': 'Language', name: lang === 'es' ? 'Español' : 'Spanish', alternateName: 'es' },
    { '@type': 'Language', name: lang === 'es' ? 'Inglés' : 'English', alternateName: 'en' },
  ],
  sameAs: [person.github, person.linkedin],
});

const website = (site: URL) => ({
  '@type': 'WebSite',
  '@id': at(site, '/#website'),
  url: at(site, '/'),
  name: person.name,
  inLanguage: ['en', 'es'],
  publisher: { '@id': at(site, '/#person') },
});

export const homeSchema = (site: URL, lang: Lang, page: Page, list: Project[]) => ({
  '@context': 'https://schema.org',
  '@graph': [
    website(site),
    {
      '@type': 'ProfilePage',
      '@id': `${page.url}#page`,
      url: page.url,
      name: page.title,
      description: page.description,
      inLanguage: lang,
      isPartOf: { '@id': at(site, '/#website') },
      mainEntity: { '@id': at(site, '/#person') },
      hasPart: list.map((p) => {
        const url = at(site, paths.project(lang, p.slug));
        return { '@type': 'CreativeWork', '@id': `${url}#work`, name: p.name, url };
      }),
    },
    personNode(site, lang),
  ],
});

export const caseSchema = (site: URL, lang: Lang, p: Project, page: Page, live?: string) => {
  const demo = demos[p.slug];
  const image = at(site, p.cover?.src ?? demo?.poster ?? '/og.jpg');
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${page.url}#page`,
        url: page.url,
        name: page.title,
        description: page.description,
        inLanguage: lang,
        isPartOf: { '@id': at(site, '/#website') },
        primaryImageOfPage: { '@type': 'ImageObject', url: image },
        breadcrumb: { '@id': `${page.url}#breadcrumb` },
        mainEntity: { '@id': `${page.url}#work` },
      },
      {
        '@type': 'CreativeWork',
        '@id': `${page.url}#work`,
        name: p.name,
        alternativeHeadline: p.tagline[lang],
        description: plain(p.lede[lang]),
        url: page.url,
        inLanguage: lang,
        image,
        author: { '@id': at(site, '/#person') },
        keywords: p.stack.map((s) => s.name).join(', '),
        ...(live ? { sameAs: [live] } : {}),
        ...(demo
          ? {
              video: {
                '@type': 'VideoObject',
                name: `${p.name}: ${p.tagline[lang]}`,
                description: `${[...demo.chapters.map((c) => c.label[lang]), ...(demo.note ? [cap(demo.note[lang])] : [])].join('. ')}.`,
                thumbnailUrl: at(site, demo.poster),
                contentUrl: at(site, demo.src),
                uploadDate: `${demo.date}T00:00:00-05:00`,
                duration: `PT${Math.round(demo.total)}S`,
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${page.url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: person.name, item: at(site, paths.home(lang)) },
          { '@type': 'ListItem', position: 2, name: p.name, item: page.url },
        ],
      },
      website(site),
      personNode(site, lang),
    ],
  };
};
