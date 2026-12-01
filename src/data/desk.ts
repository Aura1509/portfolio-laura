import type { L } from '../i18n/ui';

/*
  Copy for the desktop home: Laura's portfolio as a computer desktop at night, with an
  aurora as the wallpaper, a menu bar on top, a dock at the bottom and one window per
  section. Laura's mini walks the thread in the left lane and says the `say` lines.
*/
export const routeOrder = ['sire', 'serious-game', 'biocontrol', 'gestion-documental', 'programa-salud'];

export interface Place {
  place: L;
  coords: string;
  // what Laura says, pointing at the video, at her part and at the numbers
  say: L;
  sayWork: L;
  sayNumbers: L;
  // the same three, short enough for a phone bubble (about 30 characters)
  short: [L, L, L];
}

const univalle: L = { es: 'Universidad del Valle, Cali', en: 'Universidad del Valle, Cali' };
const florida: L = { es: 'Alcaldía de Florida, Valle del Cauca', en: 'Town hall of Florida, Valle del Cauca' };

export const places: Record<string, Place> = {
  sire: {
    place: univalle,
    coords: '3.375° N · 76.533° W',
    say: {
      es: 'Aquí construí 24 reportes con filtros y exportación a Excel y PDF, en Symfony y PostgreSQL.',
      en: 'Here I built 24 reports with filters and Excel and PDF export, in Symfony and PostgreSQL.',
    },
    sayWork: {
      es: 'También hice el procedimiento tributario, las reglas de sanciones y el menú con buscador.',
      en: 'I also built the tax procedure module, the penalty rules and the searchable menu.',
    },
    sayNumbers: {
      es: 'Todo sale de Git: 495 commits míos y 29 de las 46 migraciones.',
      en: 'All of it comes from Git: 495 of my commits and 29 of the 46 migrations.',
    },
    short: [
      { es: '24 reportes con Excel y PDF', en: '24 reports, Excel and PDF' },
      { es: 'Y el menú con buscador', en: 'Plus the searchable menu' },
      { es: '495 commits míos en Git', en: '495 of my commits in Git' },
    ],
  },
  'serious-game': {
    place: { es: 'Facultad de Ingeniería, Universidad del Valle', en: 'School of Engineering, Universidad del Valle' },
    coords: '3.374° N · 76.532° W',
    say: {
      es: 'Mi trabajo de grado: un campus 3D en el navegador para aprender HTML, CSS y JavaScript.',
      en: 'My thesis: a 3D campus in the browser for learning HTML, CSS and JavaScript.',
    },
    sayWork: {
      es: 'Lo hice yo sola: la escena en React Three Fiber, los retos, el evaluador y el robot que acompaña.',
      en: 'I built it on my own: the React Three Fiber scene, the challenges, the checker and the robot guide.',
    },
    sayNumbers: {
      es: 'El código del estudiante corre aislado y el progreso se guarda solo en su navegador.',
      en: 'Student code runs sandboxed and progress stays in the student’s own browser.',
    },
    short: [
      { es: 'Mi trabajo de grado en 3D', en: 'My 3D thesis project' },
      { es: 'Lo hice yo sola', en: 'I built it on my own' },
      { es: 'Sin cuentas de usuario', en: 'No user accounts' },
    ],
  },
  biocontrol: {
    place: florida,
    coords: '3.323° N · 76.235° W',
    say: {
      es: 'Aquí hice el frontend en React y TypeScript: el kiosco reconoce el rostro en el navegador.',
      en: 'Here I built the React and TypeScript frontend: the kiosk recognizes faces in the browser.',
    },
    sayWork: {
      es: 'El enrolamiento guarda el rostro solo después de 10 detecciones buenas.',
      en: 'Enrollment only saves a face after 10 good detections.',
    },
    sayNumbers: {
      es: 'La foto nunca sale del navegador: la API solo compara 128 números.',
      en: 'The photo never leaves the browser: the API only compares 128 numbers.',
    },
    short: [
      { es: 'Frontend en React y TypeScript', en: 'React and TypeScript frontend' },
      { es: '10 lecturas antes de guardar', en: '10 good reads before saving' },
      { es: 'La foto no sale del navegador', en: 'Photos never leave the browser' },
    ],
  },
  'gestion-documental': {
    place: florida,
    coords: '3.323° N · 76.235° W',
    say: {
      es: 'Aquí armé un archivo de PDF con permisos por cargo, en PHP sin framework y PostgreSQL.',
      en: 'Here I built a PDF archive with permissions per role, in framework-free PHP and PostgreSQL.',
    },
    sayWork: {
      es: 'El enrutador, el autocargador y el MVC son míos; después los reutilicé en Sigesalud.',
      en: 'The router, autoloader and MVC are mine; I reused them later in Sigesalud.',
    },
    sayNumbers: {
      es: 'Los archivos viven fuera de la carpeta pública y las rutas van cifradas con AES-256.',
      en: 'Files live outside the public folder and their paths are encrypted with AES-256.',
    },
    short: [
      { es: 'PDF con permisos por cargo', en: 'PDFs with role permissions' },
      { es: 'Mi propio MVC en PHP', en: 'My own PHP MVC' },
      { es: 'Rutas cifradas con AES-256', en: 'Paths encrypted with AES-256' },
    ],
  },
  'programa-salud': {
    place: florida,
    coords: '3.323° N · 76.235° W',
    say: {
      es: 'Aquí la secretaría carga cada mes y la app calcula el cumplimiento de cada meta.',
      en: 'Here the health office enters each month and the app works out every goal’s completion.',
    },
    sayWork: {
      es: 'El reporte del trimestre lo armé con Chart.js, listo para imprimir.',
      en: 'I built the quarterly report with Chart.js, ready to print.',
    },
    sayNumbers: {
      es: 'Mismo MVC propio que en Gestión documental, con sesión obligatoria en cada controlador.',
      en: 'The same in-house MVC as the document archive, with a required session on every controller.',
    },
    short: [
      { es: 'El cumplimiento de cada meta', en: 'Every goal’s completion rate' },
      { es: 'Reporte trimestral en Chart.js', en: 'Quarterly report in Chart.js' },
      { es: 'Sesión obligatoria en todo', en: 'A session on every controller' },
    ],
  },
};

export const copy = {
  meta: {
    title: { es: 'Laura Salazar · Desarrolladora full stack en Cali', en: 'Laura Salazar · Full stack developer in Cali' } as L,
    description: {
      es: 'Portafolio de Laura Salazar: sistemas para la Universidad del Valle y la Alcaldía de Florida, y un juego 3D para aprender desarrollo web. PHP, Symfony, Laravel, React y PostgreSQL.',
      en: 'Laura Salazar’s portfolio: systems for Universidad del Valle and the town hall of Florida, and a 3D game for learning web development. PHP, Symfony, Laravel, React and PostgreSQL.',
    } as L,
  },
  menu: {
    projects: { es: 'Proyectos', en: 'Projects' } as L,
    journey: { es: 'Experiencia', en: 'Experience' } as L,
    pack: { es: 'Herramientas', en: 'Tools' } as L,
    about: { es: 'Sobre mí', en: 'About' } as L,
    contact: { es: 'Contacto', en: 'Contact' } as L,
    home: { es: 'Inicio', en: 'Home' } as L,
    open: { es: 'Menú', en: 'Menu' } as L,
    close: { es: 'Cerrar menú', en: 'Close menu' } as L,
    langTo: { es: 'Read in English', en: 'Leer en español' } as L,
    clock: { es: 'Hora en Cali', en: 'Time in Cali' } as L,
  },
  dock: {
    label: { es: 'Dock', en: 'Dock' } as L,
    cv: { es: 'Hoja de vida', en: 'Résumé' } as L,
  },
  desk: {
    cv: { es: 'Hoja de vida.pdf', en: 'Resume.pdf' } as L,
    projects: { es: 'Proyectos', en: 'Projects' } as L,
  },
  windows: {
    welcome: { es: 'Bienvenida', en: 'Welcome' } as L,
    projects: { es: 'Proyectos', en: 'Projects' } as L,
    journey: { es: 'Experiencia', en: 'Experience' } as L,
    pack: { es: 'Herramientas', en: 'Tools' } as L,
    about: { es: 'Sobre mí', en: 'About me' } as L,
    contact: { es: 'Contacto', en: 'Contact' } as L,
  },
  hero: {
    hello: { es: 'Hola, soy', en: 'Hi, I am' } as L,
    seeProjects: { es: 'Ver proyectos', en: 'See projects' } as L,
    cv: { es: 'Descargar hoja de vida', en: 'Download my CV' } as L,
    figureAlt: { es: 'Laura Salazar en versión animada, saludando', en: 'Animated Laura Salazar waving' } as L,
  },
  projects: {
    heading: { es: 'Lo que he construido', en: 'What I have built' } as L,
    lede: {
      es: 'Cuatro sistemas para la Universidad del Valle y la Alcaldía de Florida, y mi trabajo de grado: un juego 3D para aprender desarrollo web.',
      en: 'Four systems for Universidad del Valle and the town hall of Florida, plus my thesis: a 3D game for learning web development.',
    } as L,
    count: { es: '5 proyectos', en: '5 projects' } as L,
    hint: { es: 'Baja para girar el carrusel', en: 'Scroll to turn the carousel' } as L,
    hintFree: { es: 'Arrastra el carrusel o usa las flechas', en: 'Drag the carousel or use the arrows' } as L,
    carousel: { es: 'Carrusel de proyectos', en: 'Project carousel' } as L,
    prev: { es: 'Proyecto anterior', en: 'Previous project' } as L,
    next: { es: 'Siguiente proyecto', en: 'Next project' } as L,
    goTo: { es: 'Ir a', en: 'Go to' } as L,
    of: { es: 'de', en: 'of' } as L,
    summary: { es: 'Para qué sirve', en: 'What it is for' } as L,
    did: { es: 'Lo que hice', en: 'What I did' } as L,
    shots: { es: 'Capturas', en: 'Screenshots' } as L,
    open: { es: 'Ver captura', en: 'Open screenshot' } as L,
    video: { es: 'Video de', en: 'Video of' } as L,
  },
  stop: {
    problem: { es: 'Para qué sirve', en: 'What it is for' } as L,
    work: { es: 'Lo que hice', en: 'What I did' } as L,
    how: { es: 'Cómo funciona', en: 'How it works' } as L,
    numbers: { es: 'En números', en: 'By the numbers' } as L,
    role: { es: 'Rol', en: 'Role' } as L,
    team: { es: 'Equipo', en: 'Team' } as L,
    period: { es: 'Periodo', en: 'Period' } as L,
    client: { es: 'Para', en: 'For' } as L,
    stack: { es: 'Stack', en: 'Stack' } as L,
    full: { es: 'Ver el caso completo', en: 'Read the full case' } as L,
    play: { es: 'Reproducir el video', en: 'Play the video' } as L,
    pause: { es: 'Pausar el video', en: 'Pause the video' } as L,
    chapters: { es: 'Capítulos del video', en: 'Video chapters' } as L,
    live: { es: 'Probar el juego', en: 'Play the game' } as L,
  },
  journey: {
    heading: { es: 'El camino hasta aquí', en: 'The road so far' } as L,
    lede: {
      es: 'Tres años haciendo software para universidades, una alcaldía y clientes de una agencia, mientras termino Ingeniería de Sistemas.',
      en: 'Three years building software for universities, a town hall and agency clients, while I finish my Systems Engineering degree.',
    } as L,
    today: { es: 'Hoy', en: 'Today' } as L,
    study: { es: 'Estudio', en: 'Studies' } as L,
    education: [
      {
        org: 'Universidad del Valle',
        role: { es: 'Ingeniería de Sistemas', en: 'Systems Engineering' } as L,
        period: { es: '2024 – grado en 2027-1', en: '2024 – graduating in 2027' } as L,
        year: '2024',
      },
      {
        org: 'Universidad del Valle',
        role: { es: 'Tecnología en Sistemas de Información', en: 'Information Systems Technology' } as L,
        period: { es: '2018 – 2022', en: '2018 – 2022' } as L,
        year: '2018',
      },
    ],
  },
  pack: {
    heading: { es: 'Mi caja de herramientas', en: 'My toolbox' } as L,
    lede: {
      es: 'Las herramientas que uso en el trabajo y en mis proyectos. Debajo de cada una, dónde la usé en esta ruta.',
      en: 'The tools I use at work and in my projects. Under each one, where I used it on this route.',
    } as L,
    usedIn: { es: 'Usada en', en: 'Used in' } as L,
    daily: { es: 'Fuera de esta ruta', en: 'Outside this route' } as L,
    learning: { es: 'Aprendiendo ahora', en: 'Learning now' } as L,
    learningBody: { es: 'AWS: EC2, Lambda y S3', en: 'AWS: EC2, Lambda and S3' } as L,
    say: {
      es: 'Lo más fuerte: PHP con Symfony y Laravel, JavaScript con React y PostgreSQL.',
      en: 'My strongest: PHP with Symfony and Laravel, JavaScript with React, and PostgreSQL.',
    } as L,
    sayShort: { es: 'PHP, React y PostgreSQL', en: 'PHP, React and PostgreSQL' } as L,
  },
  about: {
    say: {
      es: 'Esta sí soy yo, sin animación. Me gusta leer.',
      en: 'This is really me, no animation. I love reading.',
    } as L,
    sayShort: { es: 'Esta sí soy yo', en: 'This is really me' } as L,
    photoAlt: { es: 'Foto de Laura Salazar', en: 'Photo of Laura Salazar' } as L,
  },
  camp: {
    heading: { es: 'Hablemos', en: 'Let’s talk' } as L,
    say: {
      es: 'Si crees que encajo en tu equipo, escríbeme.',
      en: 'If you think I could fit your team, write to me.',
    } as L,
    sayShort: { es: 'Escríbeme al correo', en: 'Write to me' } as L,
    mailLabel: { es: 'Correo', en: 'Email' } as L,
    copy: { es: 'Copiar correo', en: 'Copy email' } as L,
    copied: { es: 'Correo copiado', en: 'Email copied' } as L,
    cv: { es: 'Descargar hoja de vida', en: 'Download my CV' } as L,
    github: { es: 'Ver mi GitHub', en: 'See my GitHub' } as L,
    foot: { es: 'Laura Salazar · Cali, Colombia. Hecho con Astro, GSAP y WebGL.', en: 'Laura Salazar · Cali, Colombia. Built with Astro, GSAP and WebGL.' } as L,
    top: { es: 'Volver al inicio', en: 'Back to the top' } as L,
  },
};

/*
  The aurora's two colors for each part of the page: `a` lights the lower rim of the
  curtains, `b` their tops. Projects use their own color as `a`.
*/
export const palettes = {
  hero: { a: '#33f0ac', b: '#6f5cff' },
  journey: { a: '#38d2ff', b: '#5b6dff' },
  pack: { a: '#a77bff', b: '#ff5fa2' },
  about: { a: '#ff7eb6', b: '#7c5cff' },
  camp: { a: '#33f0ac', b: '#ff5fa2' },
  projectB: '#6f5cff',
} as const;
