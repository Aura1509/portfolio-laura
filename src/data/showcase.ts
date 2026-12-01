import type { L } from '../i18n/ui';

export interface Tech {
  name: string;
  icon?: string;
}

export interface Showcase {
  summary: L;
  groups: { label: L; items: Tech[] }[];
}

const back = { es: 'Backend', en: 'Backend' };
const front = { es: 'Frontend', en: 'Frontend' };
const data = { es: 'Datos', en: 'Data' };

export const showcase: Record<string, Showcase> = {
  sire: {
    summary: {
      es: 'El sistema con el que el Área de Recaudos de la Universidad del Valle controla la estampilla Pro Univalle: declaraciones, pagos, fiscalización y reportes.',
      en: 'The system Universidad del Valle’s collections office uses to run the Pro Univalle levy: filings, payments, audits and reports.',
    },
    groups: [
      { label: back, items: [{ name: 'PHP 8.3', icon: 'php' }, { name: 'Symfony 7', icon: 'symfony' }, { name: 'Doctrine ORM' }, { name: 'API Platform' }] },
      { label: front, items: [{ name: 'Twig' }, { name: 'jQuery', icon: 'jquery' }, { name: 'Bootstrap 4', icon: 'bootstrap' }, { name: 'Webpack Encore', icon: 'webpack' }] },
      { label: data, items: [{ name: 'PostgreSQL', icon: 'postgresql' }, { name: 'PhpSpreadsheet' }, { name: 'wkhtmltopdf' }] },
    ],
  },
  'serious-game': {
    summary: {
      es: 'Mi trabajo de grado: un campus 3D en el navegador donde el estudiante construye la cartelera web de la Facultad de Ingeniería resolviendo retos de HTML, CSS y JavaScript, guiado por un robot.',
      en: 'My thesis: a 3D campus in the browser where students build the Engineering faculty web billboard by solving HTML, CSS and JavaScript challenges, guided by a robot.',
    },
    groups: [
      { label: { es: '3D', en: '3D' }, items: [{ name: 'React Three Fiber 9' }, { name: 'drei 10' }, { name: 'three.js 0.187' }, { name: 'postprocessing' }] },
      { label: { es: 'Frontend', en: 'Frontend' }, items: [{ name: 'React 19', icon: 'react' }, { name: 'JavaScript', icon: 'javascript' }, { name: 'Vite 6', icon: 'vitejs' }] },
      { label: { es: 'Calidad', en: 'Quality' }, items: [{ name: 'Vitest' }, { name: 'ESLint y Prettier' }, { name: 'GitHub Actions', icon: 'github' }] },
    ],
  },
  biocontrol: {
    summary: {
      es: 'Kiosco de marcación con reconocimiento facial y panel de Talento Humano para la Alcaldía de Florida, Valle. El rostro se analiza en el navegador.',
      en: 'A face-recognition time clock kiosk plus an HR admin panel for the town hall of Florida, Valle. Faces are processed in the browser.',
    },
    groups: [
      { label: front, items: [{ name: 'React 19', icon: 'react' }, { name: 'TypeScript', icon: 'typescript' }, { name: 'Vite', icon: 'vitejs' }, { name: 'Tailwind CSS 4', icon: 'tailwindcss' }] },
      { label: { es: 'IA en el navegador', en: 'In-browser AI' }, items: [{ name: 'face-api' }, { name: 'TensorFlow.js', icon: 'tensorflow' }] },
      { label: back, items: [{ name: 'Node.js', icon: 'nodejs' }, { name: 'Express', icon: 'express' }, { name: 'WebAuthn' }] },
    ],
  },
  'gestion-documental': {
    summary: {
      es: 'Archivo digital de la Alcaldía de Florida: cada dependencia sube sus PDF, el administrador los aprueba o los devuelve y cada cargo tiene sus propios permisos.',
      en: 'A digital archive for the town hall of Florida: each department uploads its PDFs, an admin approves or returns them, and each role has its own permissions.',
    },
    groups: [
      { label: back, items: [{ name: 'PHP 8.2 (MVC propio)', icon: 'php' }, { name: 'PDO' }, { name: 'OpenSSL AES-256' }] },
      { label: front, items: [{ name: 'Bootstrap 5', icon: 'bootstrap' }, { name: 'jQuery', icon: 'jquery' }, { name: 'DataTables' }, { name: 'SweetAlert2' }] },
      { label: data, items: [{ name: 'PostgreSQL', icon: 'postgresql' }, { name: 'PhpSpreadsheet' }] },
    ],
  },
  'programa-salud': {
    summary: {
      es: 'Seguimiento mensual de las metas de salud pública de la Alcaldía de Florida: calcula el cumplimiento y arma el reporte del trimestre con gráficas.',
      en: 'Monthly tracking of public health goals for the town hall of Florida: it works out completion rates and builds the quarterly report with charts.',
    },
    groups: [
      { label: back, items: [{ name: 'PHP (MVC propio)', icon: 'php' }, { name: 'PDO' }] },
      { label: front, items: [{ name: 'JavaScript (fetch)', icon: 'javascript' }, { name: 'Chart.js' }, { name: 'Bootstrap 5', icon: 'bootstrap' }, { name: 'jQuery', icon: 'jquery' }, { name: 'DataTables' }] },
      { label: data, items: [{ name: 'PostgreSQL', icon: 'postgresql' }] },
    ],
  },
};
