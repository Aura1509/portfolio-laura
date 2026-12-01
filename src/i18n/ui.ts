export type Lang = 'es' | 'en';
export type L = Record<Lang, string>;

export const t = (value: L, lang: Lang) => value[lang];

// English is the default language at the root; Spanish lives under /es/
export const paths = {
  home: (lang: Lang) => (lang === 'en' ? '/' : '/es/'),
  project: (lang: Lang, slug: string) => (lang === 'en' ? `/projects/${slug}/` : `/es/proyectos/${slug}/`),
};

export const ui = {
  skip: { es: 'Saltar al contenido', en: 'Skip to content' },
  navProjects: { es: 'Proyectos', en: 'Projects' },
  navAbout: { es: 'Sobre mí', en: 'About' },
  navExperience: { es: 'Experiencia', en: 'Experience' },
  navStack: { es: 'Herramientas', en: 'Tools' },
  navContact: { es: 'Contacto', en: 'Contact' },
  menu: { es: 'Menú', en: 'Menu' },
  close: { es: 'Cerrar', en: 'Close' },
  writeMe: { es: 'Escribirme', en: 'Email me' },
  downloadCv: { es: 'Descargar hoja de vida', en: 'Download my CV' },
  seeProject: { es: 'Ver el proyecto', en: 'See the project' },
  backHome: { es: 'Volver al inicio', en: 'Back to home' },
  nextProject: { es: 'Siguiente proyecto', en: 'Next project' },
  langLabel: { es: 'Idioma', en: 'Language' },
  received: { es: 'Recibido', en: 'Received' },
  copy: { es: 'Copiar correo', en: 'Copy email' },
  copied: { es: 'Correo copiado', en: 'Email copied' },
};
