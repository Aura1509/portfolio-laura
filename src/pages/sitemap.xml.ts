import type { APIRoute } from 'astro';
import { projects } from '../data/projects';
import { paths, type Lang } from '../i18n/ui';

const langs: Lang[] = ['en', 'es'];

export const GET: APIRoute = ({ site, url }) => {
  const at = (path: string) => new URL(path, site ?? url).href;
  const pages = [(l: Lang) => paths.home(l), ...projects.map((p) => (l: Lang) => paths.project(l, p.slug))];
  const urls = pages.flatMap((path) => {
    const links = [...langs.map((l) => [l, path(l)]), ['x-default', path('en')]]
      .map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${at(href)}"/>`)
      .join('\n');
    return langs.map((l) => `  <url>\n    <loc>${at(path(l))}</loc>\n${links}\n  </url>`);
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
};
