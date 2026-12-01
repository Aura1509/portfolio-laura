// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
// English became the default language: the old addresses (Spanish at the root, English under
// /en/) still lead to the same pages
const slugs = ['sire', 'serious-game', 'biocontrol', 'gestion-documental', 'programa-salud'];
const redirects = {
  '/en': '/',
  ...Object.fromEntries(slugs.flatMap((s) => [[`/en/projects/${s}`, `/projects/${s}/`], [`/proyectos/${s}`, `/es/proyectos/${s}/`]])),
};

export default defineConfig({
  site: 'https://laura-salazar.is-a.dev',
  devToolbar: { enabled: false },
  redirects,
});
