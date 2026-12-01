import type { L } from '../i18n/ui';

export interface Chapter {
  t: number;
  label: L;
}

export interface Demo {
  src: string;
  webm?: string;
  poster: string;
  w: number;
  h: number;
  total: number;
  chapters: Chapter[];
  note?: L;
}

const v = (slug: string, total: number, chapters: Chapter[], note?: L): Demo => ({
  src: `/media/${slug}/demo.mp4`,
  poster: `/media/${slug}/demo.webp`,
  w: 1600,
  h: 1000,
  total,
  chapters,
  note,
});

export const demos: Record<string, Demo> = {
  sire: v(
    'sire',
    17.36,
    [
      { t: 0, label: { es: 'Abre los reportes de recaudo', en: 'Opens the collection reports' } },
      { t: 4.98, label: { es: 'Revisa los filtros de un reporte', en: 'Checks a report’s filters' } },
      { t: 8.85, label: { es: 'Busca y abre Llamadas', en: 'Searches and opens Calls' } },
    ],
    { es: 'grabación del ambiente de desarrollo, datos difuminados', en: 'recorded on the development server, data blurred' }
  ),
  biocontrol: v('biocontrol', 17.23, [
    { t: 0, label: { es: 'Marca con el rostro', en: 'Clocks in with a face' } },
    { t: 6.21, label: { es: 'Entra al panel', en: 'Opens the admin panel' } },
    { t: 11.74, label: { es: 'Funcionarios', en: 'Staff' } },
    { t: 13.79, label: { es: 'Marcaciones', en: 'Clock-ins' } },
    { t: 15.45, label: { es: 'Informes', en: 'Reports' } },
  ]),
  'gestion-documental': v('gestion-documental', 23.83, [
    { t: 0, label: { es: 'Entra con su cédula', en: 'Signs in' } },
    { t: 4.13, label: { es: 'Revisa los documentos', en: 'Browses documents' } },
    { t: 7.19, label: { es: 'Cambia un estado', en: 'Changes a status' } },
    { t: 10.74, label: { es: 'Permisos por cargo', en: 'Role permissions' } },
    { t: 16.44, label: { es: 'Sube varios PDF', en: 'Uploads PDFs' } },
  ]),
  'serious-game': {
    src: '/media/serious-game/video.mp4',
    webm: '/media/serious-game/video.webm',
    poster: '/media/serious-game/poster.webp',
    w: 1600,
    h: 1000,
    total: 40.7,
    // the video opens on the campus as the game starts (held a moment), with the controls dialog cut out
    chapters: [
      { t: 0, label: { es: 'Recorre el campus con el robot', en: 'Walks the campus with the robot' } },
      { t: 10.33, label: { es: 'Entra al aula del reto H1', en: 'Enters the H1 classroom' } },
      { t: 17.93, label: { es: 'Corrige el código y pide una pista', en: 'Fixes the code and asks for a hint' } },
      { t: 29.53, label: { es: 'Supera las dos partes del reto', en: 'Passes both parts of the challenge' } },
    ],
    note: {
      es: 'grabación del prototipo publicado, con el recorrido y la escritura acelerados',
      en: 'recorded on the published prototype, with the walk and the typing sped up',
    },
  },
  'programa-salud': v('programa-salud', 20.57, [
    { t: 0, label: { es: 'Inicia sesión', en: 'Signs in' } },
    { t: 3.13, label: { es: 'Revisa las metas del año', en: 'Reviews the year’s goals' } },
    { t: 7.18, label: { es: 'Corrige el dato de un mes', en: 'Fixes a monthly value' } },
    { t: 13.14, label: { es: 'Genera el reporte trimestral', en: 'Builds the quarterly report' } },
  ]),
};
