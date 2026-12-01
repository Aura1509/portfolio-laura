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
  date: string;
}

const v = (slug: string, total: number, chapters: Chapter[], note?: L): Demo => ({
  src: `/media/${slug}/demo.mp4`,
  poster: `/media/${slug}/demo.webp`,
  w: 1600,
  h: 1000,
  total,
  chapters,
  note,
  date: '2026-11-30',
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
    poster: '/media/serious-game/poster.webp',
    w: 1280,
    h: 800,
    total: 35.53,
    date: '2026-12-01',
    chapters: [
      { t: 0, label: { es: 'Entra al juego y elige avatar', en: 'Starts the game and picks an avatar' } },
      { t: 6.95, label: { es: 'Recorre el campus con el robot', en: 'Walks the campus with the robot' } },
      { t: 16.84, label: { es: 'Corrige el código y pide una pista', en: 'Fixes the code and asks for a hint' } },
      { t: 29.69, label: { es: 'Supera la parte 2 y gana la medalla', en: 'Passes part 2 and earns the medal' } },
    ],
    note: {
      es: 'grabación de la versión más reciente, con el recorrido y la escritura acelerados',
      en: 'recorded on the latest build, with the walk and the typing sped up',
    },
  },
  'programa-salud': v('programa-salud', 20.57, [
    { t: 0, label: { es: 'Inicia sesión', en: 'Signs in' } },
    { t: 3.13, label: { es: 'Revisa las metas del año', en: 'Reviews the year’s goals' } },
    { t: 7.18, label: { es: 'Corrige el dato de un mes', en: 'Fixes a monthly value' } },
    { t: 13.14, label: { es: 'Genera el reporte trimestral', en: 'Builds the quarterly report' } },
  ]),
};
