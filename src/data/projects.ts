import type { L } from '../i18n/ui';

export interface Shot {
  src: string;
  w: number;
  h: number;
  alt: L;
}

export interface Step {
  shot: Shot;
  title: L;
  body: L;
}

export interface Num {
  value: number;
  label: L;
  prefix?: string;
  suffix?: string;
}

export interface Project {
  slug: string;
  no: string;
  name: string;
  color: string;
  ink: string;
  tagline: L;
  client: L;
  period?: L;
  role: L;
  team?: L;
  lede: L;
  tags: string[];
  stack: { name: string; icon?: string }[];
  numbers: Num[];
  numbersNote?: L;
  contributions: { title: L; body: L }[];
  cover?: Shot;
  steps: Step[];
  mobile: Shot[];
  note?: L;
  arch?: { nodes: L[]; caption: L };
  decisions?: L[];
}

const D = (slug: string, name: string, alt: L): Shot => ({ src: `/media/${slug}/${name}.webp`, w: 2000, h: 1250, alt });
const M = (slug: string, name: string, alt: L): Shot => ({ src: `/media/${slug}/${name}.webp`, w: 780, h: 1688, alt });

export const sireReports: L[] = [
  { es: 'Catálogo de agentes retenedores activos', en: 'Catalog of active withholding agents' },
  { es: 'Catálogo de agentes retenedores inactivos', en: 'Catalog of inactive withholding agents' },
  { es: 'Agentes con periodos gravables omisos', en: 'Agents with unfiled tax periods' },
  { es: 'Agentes por sede y distrito', en: 'Agents by campus and district' },
  { es: 'Agentes activos por sede y distrito', en: 'Active agents by campus and district' },
  { es: 'Agentes inactivos por sede y distrito', en: 'Inactive agents by campus and district' },
  { es: 'Auxiliar de descarga de extemporáneos', en: 'Late filings download ledger' },
  { es: 'Auxiliar de descarga de intereses de mora', en: 'Late interest download ledger' },
  { es: 'Auxiliar de descarga de novedades', en: 'Changes download ledger' },
  { es: 'Clase de agente retenedor', en: 'Withholding agent class' },
  { es: 'Composición del recaudo por concepto y grupo', en: 'Collections by concept and group' },
  { es: 'Cruce de saldos histórico', en: 'Historical balance reconciliation' },
  { es: 'Estado de cuenta consolidado por edad de vencimiento', en: 'Consolidated statement by aging' },
  { es: 'Estado de cuenta por edad de vencimiento', en: 'Statement by aging' },
  { es: 'Ingreso certificado consolidado', en: 'Certified income, consolidated' },
  { es: 'Ingreso certificado detallado', en: 'Certified income, detailed' },
  { es: 'Recaudo histórico por concepto', en: 'Historical collections by concept' },
  { es: 'Recaudo histórico por sede regional', en: 'Historical collections by regional campus' },
  { es: 'Recaudo histórico por sedes', en: 'Historical collections by campus' },
  { es: 'Saldos por periodo gravable', en: 'Balances by tax period' },
  { es: 'Situación integral de cumplimiento', en: 'Overall compliance status' },
  { es: 'Variación del recaudo consolidado', en: 'Consolidated collections variance' },
  { es: 'Variación del recaudo consolidado por grupos', en: 'Collections variance by group' },
  { es: 'Variación del recaudo por concepto', en: 'Collections variance by concept' },
];

export const live: Record<string, string> = { 'serious-game': 'https://aura1509.github.io/serious-game-frontend/' };

export const projects: Project[] = [
  {
    slug: 'sire',
    no: '01',
    name: 'SIRE',
    color: '#ff7a59',
    ink: '#160a05',
    tagline: { es: 'Recaudo de la estampilla de la Universidad del Valle', en: 'Levy collection system for Universidad del Valle' },
    client: { es: 'Universidad del Valle', en: 'Universidad del Valle' },
    period: { es: 'Feb 2025 – hoy', en: 'Feb 2025 – present' },
    role: { es: 'Desarrolladora full stack', en: 'Full stack developer' },
    team: { es: '2 desarrolladores activos desde 2025', en: '2 active developers since 2025' },
    lede: {
      es: 'SIRE es el Sistema de Información de Recaudo y Estampilla. Con él, el Área de Recaudos de la Universidad del Valle controla la Estampilla Pro Univalle: los agentes retenedores (departamentos, municipios y entidades públicas) declaran, pagan y se fiscalizan ahí. Entré al equipo en febrero de 2025.',
      en: 'SIRE is Universidad del Valle’s collections and levy system. The university’s collections office uses it to manage the Estampilla Pro Univalle, a public levy that funds the university: withholding agents (departments, municipalities and public entities) file, pay and get audited there. I joined the team in February 2025.',
    },
    tags: ['Symfony', 'PostgreSQL', 'JavaScript'],
    stack: [
      { name: 'PHP 8.3', icon: 'php' },
      { name: 'Symfony 7', icon: 'symfony' },
      { name: 'Doctrine ORM' },
      { name: 'API Platform' },
      { name: 'PostgreSQL', icon: 'postgresql' },
      { name: 'Twig' },
      { name: 'JavaScript (ES6) y jQuery', icon: 'jquery' },
      { name: 'Webpack Encore', icon: 'webpack' },
      { name: 'Bootstrap 4', icon: 'bootstrap' },
      { name: 'PhpSpreadsheet' },
      { name: 'wkhtmltopdf' },
      { name: 'GitLab', icon: 'gitlab' },
    ],
    numbers: [
      { value: 495, label: { es: 'commits míos', en: 'commits of mine' } },
      { value: 88, label: { es: 'merge requests revisadas', en: 'reviewed merge requests' } },
      { value: 24, label: { es: 'reportes nuevos con Excel y PDF', en: 'new reports with Excel and PDF' } },
      { value: 83433, label: { es: 'líneas del código actual son mías (24 %)', en: 'lines of today’s code are mine (24%)' } },
      { value: 29, label: { es: 'de las 46 migraciones de base de datos', en: 'of the 46 database migrations' } },
      { value: 1198, label: { es: 'archivos tocados', en: 'files touched' } },
    ],
    numbersNote: {
      es: 'Datos sacados del historial de Git del proyecto (git log y git blame), de marzo de 2025 a noviembre de 2026.',
      en: 'Numbers taken from the project’s Git history (git log and git blame), March 2025 to November 2026.',
    },
    contributions: [
      {
        title: { es: 'Suite de reportes de recaudo', en: 'Collections reporting suite' },
        body: {
          es: 'En 2026 hice 24 reportes nuevos (historias de usuario HU-2 a HU-29), cada uno con filtros, exportación a Excel y PDF, su proveedor de datos y su plantilla. También dejé una plantilla general para reportes y una guía de 1.498 líneas para el equipo.',
          en: 'In 2026 I built 24 new reports (user stories HU-2 to HU-29), each with filters, Excel and PDF export, its own data provider and template. I also left a shared report template and a 1,498-line guide for the team.',
        },
      },
      {
        title: { es: 'Procedimiento tributario', en: 'Tax procedure module' },
        body: {
          es: 'Unas 12 tablas de configuración, los formularios de llamadas y correos oficiales con validación en jQuery y una ventana para buscar agentes retenedores.',
          en: 'About 12 configuration tables, the official call and email forms with jQuery validation, and a search popup for withholding agents.',
        },
      },
      {
        title: { es: 'Reglas de recaudo', en: 'Collection rules' },
        body: {
          es: 'Sanciones y sanción mínima con cálculo automático, tablas de UVT, salario mínimo y calendario fiscal, la clase de contribuyente con validación de vigencias y el módulo de zonas.',
          en: 'Penalties and minimum penalty with automatic calculation, tables for UVT, minimum wage and the fiscal calendar, taxpayer classes with validity-period checks, and the zones module.',
        },
      },
      {
        title: { es: 'Documentos de recaudo', en: 'Collection documents' },
        body: {
          es: 'Ajuste y anulación de documentos, y la descarga de novedades con reversión.',
          en: 'Adjusting and cancelling documents, plus downloading changes with the option to reverse them.',
        },
      },
      {
        title: { es: 'Menú y permisos', en: 'Menu and permissions' },
        body: {
          es: 'Rediseñé el menú lateral con buscador e íconos, y armé el menú por rol y por usuario.',
          en: 'I redesigned the side menu with search and icons, and built menus per role and per user.',
        },
      },
      {
        title: { es: 'Base de datos', en: 'Database' },
        body: {
          es: '29 migraciones de Doctrine y migraciones de datos, como la de zonas y la renumeración de grupos de agentes.',
          en: '29 Doctrine migrations plus data migrations, such as zones and renumbering agent groups.',
        },
      },
    ],
    arch: {
      nodes: [
        { es: 'Agentes retenedores', en: 'Withholding agents' },
        { es: 'Documento de recaudo', en: 'Collection document' },
        { es: 'SIRE · Symfony + PostgreSQL', en: 'SIRE · Symfony + PostgreSQL' },
        { es: 'Reportes en Excel y PDF', en: 'Excel and PDF reports' },
        { es: 'Área de Recaudos', en: 'Collections office' },
      ],
      caption: { es: 'Departamentos, municipios y entidades públicas declaran y pagan la estampilla. SIRE guarda cada documento, aplica sanciones e intereses y le entrega los reportes al área de recaudos.', en: 'Departments, municipalities and public entities file and pay the levy. SIRE stores every document, applies penalties and interest, and gives the collections office its reports.' },
    },
    decisions: [
      { es: 'Cada reporte tiene su proveedor de datos, su filtro y su plantilla, así que uno nuevo reutiliza la misma estructura en vez de copiar código.', en: 'Every report has its own data provider, filter and template, so a new one reuses the same structure instead of copying code.' },
      { es: 'La exportación usa PhpSpreadsheet para Excel y wkhtmltopdf para PDF, desde la misma consulta.', en: 'Exports use PhpSpreadsheet for Excel and wkhtmltopdf for PDF, from the same query.' },
      { es: 'Los cambios de base de datos van en migraciones de Doctrine, revisadas en merge requests antes de llegar a producción.', en: 'Database changes ship as Doctrine migrations, reviewed in merge requests before reaching production.' },
    ],
    cover: { src: '/media/sire/d-reportes.webp', w: 1920, h: 1200, alt: { es: 'Cuadrícula de reportes auxiliares del módulo de recaudo de SIRE', en: 'Grid of auxiliary reports in SIRE’s collections module' } },
    steps: [
      {
        shot: { src: '/media/sire/d-inicio.webp', w: 1920, h: 1200, alt: { es: 'Menú principal de SIRE con sus cinco módulos y el buscador', en: 'SIRE main menu with its five modules and the search box' } },
        title: { es: 'Menú principal', en: 'Main menu' },
        body: {
          es: 'Los cinco módulos del sistema. Trabajé en este menú: lo ordené por secciones (funcionalidades, reportes y tablas de configuración), ajusté los íconos y le hice el buscador.',
          en: 'The system’s five modules. I worked on this menu: I grouped it into sections (features, reports and settings tables), adjusted the icons and built its search.',
        },
      },
      {
        shot: { src: '/media/sire/d-reportes.webp', w: 1920, h: 1200, alt: { es: 'Cuadrícula de reportes auxiliares del módulo de recaudo', en: 'Grid of auxiliary reports in the collections module' } },
        title: { es: 'Reportes de recaudo', en: 'Collection reports' },
        body: {
          es: 'Los reportes se abren en una cuadrícula por categoría. Varios de estos auxiliares hacen parte de los 24 reportes que construí en 2026.',
          en: 'Reports open in a grid by category. Several of these ledgers are among the 24 reports I built in 2026.',
        },
      },
      {
        shot: { src: '/media/sire/d-reporte-filtros.webp', w: 1920, h: 1200, alt: { es: 'Formulario de filtros del reporte de catálogo de agentes retenedores', en: 'Filter form of the withholding agents catalog report' } },
        title: { es: 'Filtros de un reporte', en: 'Report filters' },
        body: {
          es: 'Cada reporte tiene su formulario: tipo de reporte, grupo, zona y fechas. Sale en Excel o PDF según lo que se configure en Variables de Reportes.',
          en: 'Each report has its own form: report type, group, zone and dates. It exports to Excel or PDF depending on what is set in Report Variables.',
        },
      },
      {
        shot: { src: '/media/sire/d-llamadas.webp', w: 1920, h: 1200, alt: { es: 'Consulta de llamadas a agentes retenedores', en: 'Search screen for calls to withholding agents' } },
        title: { es: 'Registro de llamadas', en: 'Call records' },
        body: {
          es: 'La consulta de llamadas a los agentes retenedores, con filtros por agente, entidad, resultado y periodo.',
          en: 'The search screen for calls to withholding agents, filtered by agent, entity, outcome and period.',
        },
      },
    ],
    mobile: [],
    note: {
      es: 'Las pantallas y el video son del ambiente de desarrollo de SIRE y tienen los datos difuminados, porque el sistema maneja información real de la universidad y de entidades públicas.',
      en: 'The screens and the video come from SIRE’s development server with the data blurred, because the system holds real data from the university and public entities.',
    },
  },
  {
    slug: 'serious-game',
    no: '02',
    name: 'Serious game Web 3D',
    color: '#b8a1ff',
    ink: '#120d1f',
    tagline: { es: 'Campus 3D para aprender HTML, CSS y JavaScript', en: 'A 3D campus for learning HTML, CSS and JavaScript' },
    client: { es: 'Trabajo de grado, Universidad del Valle', en: 'Undergraduate thesis, Universidad del Valle' },
    period: { es: '2026, en desarrollo', en: '2026, in progress' },
    role: { es: 'Desarrolladora única', en: 'Sole developer' },
    team: {
      es: 'Trabajo individual, con tres directores de la Universidad del Valle',
      en: 'Solo work, advised by three professors at Universidad del Valle',
    },
    lede: {
      es: 'Mi trabajo de grado en Ingeniería de Sistemas: un serious game que corre en el navegador y apoya el aprendizaje de la integración de HTML, CSS y JavaScript y la revisión crítica del código que sugiere la IA. El estudiante recorre un campus 3D inspirado en la plazoleta de la Facultad de Ingeniería de Univalle y construye, edificio por edificio, la cartelera web de la Facultad.',
      en: 'My undergraduate thesis in Systems Engineering: a serious game that runs in the browser and helps students learn how HTML, CSS and JavaScript work together and how to review AI-suggested code critically. Students walk a 3D campus inspired by the Engineering plaza at Univalle and build the faculty web billboard, one building at a time.',
    },
    tags: ['React', 'Three.js', 'WebGL'],
    stack: [
      { name: 'React 19', icon: 'react' },
      { name: 'React Three Fiber 9 y drei 10' },
      { name: 'three.js 0.187 (WebGL)' },
      { name: 'postprocessing (N8AO, brillo y SMAA)' },
      { name: 'three-mesh-bvh' },
      { name: 'JavaScript', icon: 'javascript' },
      { name: 'Vite 6', icon: 'vitejs' },
      { name: 'Vitest' },
      { name: 'Blender, glTF y Draco' },
      { name: 'GitHub Actions y GitHub Pages', icon: 'github' },
    ],
    numbers: [
      { value: 20, label: { es: 'retos en el diseño del juego; los 5 del edificio HTML ya se juegan', en: 'challenges in the game design; the 5 in the HTML building are playable' } },
      { value: 64, label: { es: 'criterios que revisa el evaluador en los retos de HTML', en: 'criteria the checker reviews across the HTML challenges' } },
      { value: 11, label: { es: 'tipos de criterio genéricos, porque los retos son datos en JSON', en: 'generic criterion types, because challenges are JSON data' } },
      { value: 226, label: { es: 'pruebas automáticas en Vitest', en: 'automated tests in Vitest' } },
      { value: 8, label: { es: 'decisiones de diseño documentadas', en: 'documented design decisions' } },
      { value: 14301, label: { es: 'líneas de JavaScript y JSX', en: 'lines of JavaScript and JSX' } },
    ],
    numbersNote: {
      es: 'Datos de la versión más reciente, a diciembre de 2026: data/retos, el esquema de retos, tests, docs/decisiones y src.',
      en: 'Numbers from the latest build, as of December 2026: data/retos, the challenge schema, tests, docs/decisiones and src.',
    },
    contributions: [
      {
        title: { es: 'Campus 3D jugable', en: 'Playable 3D campus' },
        body: {
          es: 'El campus de Blender se carga en React Three Fiber con colisiones (three-mesh-bvh), escaleras, salto, puertas que se abren solas y una cámara en tercera persona que no atraviesa los muros.',
          en: 'The Blender campus loads in React Three Fiber with collisions (three-mesh-bvh), stairs, jumping, doors that open on their own and a third-person camera that never goes through walls.',
        },
      },
      {
        title: { es: 'Robot asistente', en: 'Robot guide' },
        body: {
          es: 'Un robot hecho con figuras básicas y una cara dibujada con un shader. Vuela junto al estudiante, presenta cada edificio, explica la teoría con un ejemplo animado, da pistas graduales y puede hablar con la voz del navegador.',
          en: 'A robot made of basic shapes with a shader-drawn face. It flies next to the student, introduces each building, explains the theory with an animated example, gives graded hints and can speak with the browser voice.',
        },
      },
      {
        title: { es: 'Reto en el aula', en: 'In-classroom challenge' },
        body: {
          es: 'La cámara se fija frente al tablero, la cartelera del estudiante se proyecta en vivo y una libreta reúne la teoría, la consigna, un editor con números de línea y las pistas. Un panel muestra qué regiones reconoce un lector de pantalla mientras se escribe.',
          en: 'The camera locks onto the board, the student billboard is projected live on it and a notebook holds the theory, the instructions, a code editor with line numbers and the hints. A panel shows which regions a screen reader recognizes while you type.',
        },
      },
      {
        title: { es: 'Ejecución aislada y evaluador', en: 'Sandboxed run and checker' },
        body: {
          es: 'El código corre en un iframe oculto con sandbox, así un error nunca rompe la escena. Un evaluador por plantillas revisa estructura, estilos y eventos, y la retroalimentación explica la causa con un mensaje por región.',
          en: 'The code runs in a hidden sandboxed iframe, so an error never breaks the scene. A template-based checker reviews structure, styles and events, and the feedback explains the cause with one message per region.',
        },
      },
      {
        title: { es: 'Edificio HTML completo', en: 'Full HTML building' },
        body: {
          es: 'Cinco retos jugables, del H1 al reto final, que tiene cuatro variantes y se elige al azar. Cada reto entrega una medalla dibujada por código y, con las cinco, se gana la llave que abre el edificio CSS.',
          en: 'Five playable challenges, from H1 to the final one, which has four variants picked at random. Each challenge awards a medal drawn in code, and all five earn the key that opens the CSS building.',
        },
      },
      {
        title: { es: 'Personajes y ambiente', en: 'Characters and setting' },
        body: {
          es: 'Diez avatares propios generados con un script de Blender: el jugador elige entre seis y las 26 personas del campus usan ocho con otra ropa y otro pelo. Caminan, se sientan, conversan y parpadean, y seis estudiantes piden ayuda con ejercicios cortos. El campus tiene árboles locales generados por código y un ciclo de día y noche.',
          en: 'Ten avatars of my own, generated with a Blender script: players choose from six, and the 26 people on campus use eight of them with different clothes and hair. They walk, sit, talk and blink, and six students ask for help with short exercises. The campus has procedural local trees and a day and night cycle.',
        },
      },
      {
        title: { es: 'Accesibilidad y pruebas', en: 'Accessibility and tests' },
        body: {
          es: 'Se juega con el teclado, con foco controlado, anuncios para lectores de pantalla y un botón para pausar las animaciones. En el campus hay personas con discapacidad que cuentan qué necesitan de una página accesible. 226 pruebas en Vitest corren en integración continua antes de publicar en GitHub Pages.',
          en: 'It is played with the keyboard, with managed focus, screen reader announcements and a button to pause animations. People with disabilities on campus explain what they need from an accessible page. 226 Vitest tests run in CI before every GitHub Pages deploy.',
        },
      },
    ],
    cover: D('serious-game', 'd-plazoleta', { es: 'Avatar y robot asistente camino al edificio HTML en el campus 3D', en: 'Avatar and robot guide on the way to the HTML building in the 3D campus' }),
    arch: {
      nodes: [
        { es: 'Estudiante con teclado', en: 'Student with a keyboard' },
        { es: 'Campus 3D en React Three Fiber', en: '3D campus in React Three Fiber' },
        { es: 'Banco de retos en JSON', en: 'JSON challenge bank' },
        { es: 'Iframe aislado + evaluador', en: 'Sandboxed iframe + checker' },
        { es: 'Retroalimentación, pistas y progreso local', en: 'Feedback, hints and local progress' },
      ],
      caption: {
        es: 'El estudiante recorre el campus hasta un aula; el controlador toma el reto del banco, ejecuta el código en una página aislada, el evaluador revisa los criterios y el robot explica qué falta. El progreso se guarda solo en el navegador.',
        en: 'The student walks the campus into a classroom; the controller takes the challenge from the bank, runs the code in an isolated page, the checker reviews the criteria and the robot explains what is missing. Progress stays in the browser.',
      },
    },
    decisions: [
      {
        es: 'Los retos son datos: cada uno es un JSON validado con un esquema y el código solo implementa tipos de criterio genéricos, así agregar un reto no exige reprogramar el juego.',
        en: 'Challenges are data: each one is a JSON file checked against a schema and the code only implements generic criterion types, so adding a challenge needs no new game code.',
      },
      {
        es: 'El código del estudiante corre en un iframe oculto con srcdoc y sandbox, para que un error nunca rompa la escena 3D. Cortar los ciclos infinitos sigue pendiente.',
        en: 'Student code runs in a hidden iframe with srcdoc and sandbox, so an error never breaks the 3D scene. Stopping infinite loops is still an open item.',
      },
      {
        es: 'Pasé la interfaz a React y la escena a React Three Fiber, pero el banco de retos, la ejecución, el evaluador, la retroalimentación y el progreso siguen siendo JavaScript sin framework y se prueban por separado.',
        en: 'I moved the interface to React and the scene to React Three Fiber, but the challenge bank, the sandbox, the checker, the feedback and the progress modules stay framework-free JavaScript and are tested on their own.',
      },
      {
        es: 'Cada reto entrega una medalla y cada edificio una llave que abre el siguiente, como lo pide el documento de grado. Las medallas y las llaves salen de los retos superados, así que el guardado no tuvo que cambiar.',
        en: 'Each challenge awards a medal and each building a key that opens the next one, as the thesis document requires. Medals and keys are derived from the passed challenges, so saving did not have to change.',
      },
      {
        es: 'Al cargar, las piezas de cada avatar se unen en una sola malla con el color en los vértices, así cada persona se dibuja en tres llamadas y no en veinte.',
        en: 'On load, the pieces of each avatar are merged into one mesh with vertex colors, so each person takes three draw calls instead of twenty.',
      },
      {
        es: 'Si el juego baja de 24 cuadros por segundo, activa solo los gráficos ligeros y lo anuncia.',
        en: 'If the game drops below 24 frames per second, it switches to light graphics on its own and says so.',
      },
    ],
    steps: [
      {
        shot: D('serious-game', 'd-campus', { es: 'Avatar cruzando el arco de la entrada hacia la cúpula mientras el robot cuenta que hay que construir la cartelera de la Facultad', en: 'Avatar walking through the entrance arch toward the dome while the robot explains the faculty billboard to build' }),
        title: { es: 'Entrada al campus', en: 'Campus entrance' },
        body: {
          es: 'Después de elegir avatar, el juego empieza antes del arco, junto a una zona de estudio. El robot cuenta la misión: construir la cartelera web de la Facultad, empezando por el edificio HTML.',
          en: 'After picking an avatar, the game starts before the arch, next to a study area. The robot explains the mission: build the faculty web billboard, starting with the HTML building.',
        },
      },
      {
        shot: D('serious-game', 'd-plazoleta', { es: 'Avatar y robot rodeando la cúpula, con estudiantes sentados en las gradas y la cartelera de logros al fondo', en: 'Avatar and robot going around the dome, with students sitting on the steps and the achievements board behind' }),
        title: { es: 'Camino al edificio HTML', en: 'On the way to the HTML building' },
        body: {
          es: 'Alrededor de la cúpula hay estudiantes con los que se puede hablar. Cada edificio le aporta algo a la cartelera: estructura, estilo, comportamiento y revisión del código de la IA, y la cartelera de logros de la cúpula muestra el avance.',
          en: 'Around the dome there are students you can talk to. Each building adds something to the billboard: structure, style, behavior and the review of AI code, and the achievements board under the dome shows the progress.',
        },
      },
      {
        shot: D('serious-game', 'd-aula', { es: 'Aula 1 con la columna de luz amarilla, el robot presentando el edificio HTML y el aviso para empezar el reto H1', en: 'Classroom 1 with the yellow light column, the robot introducing the HTML building and the prompt to start challenge H1' }),
        title: { es: 'Aula 1 del edificio HTML', en: 'Classroom 1 in the HTML building' },
        body: {
          es: 'La columna de luz amarilla marca el destino. Con R el robot da un consejo y con Enter empieza el reto H1.',
          en: 'A yellow light column marks the destination. R asks the robot for advice and Enter starts challenge H1.',
        },
      },
      {
        shot: D('serious-game', 'd-reto', { es: 'Panel del reto H1 con teoría y editor, la cartelera en el tablero y el panel de lo que reconoce el lector de pantalla', en: 'Challenge H1 panel with theory and editor, the billboard on the board and the panel with what a screen reader recognizes' }),
        title: { es: 'Reto H1: De div a semántica', en: 'Challenge H1: From div to semantics' },
        body: {
          es: 'La libreta trae la teoría, la consigna y el editor. La cartelera se proyecta en vivo en el tablero, que marca cada contenedor con su etiqueta, y un panel cuenta cuántas regiones reconoce un lector de pantalla.',
          en: 'The notebook holds the theory, the instructions and the editor. The billboard is projected live on the board, which tags each container, and a panel counts how many regions a screen reader recognizes.',
        },
      },
      {
        shot: D('serious-game', 'd-pista', { es: 'Mensajes de error por región, la primera pista del robot y el header ya reconocido en el tablero', en: 'Error messages for each region, the first hint from the robot and the header already recognized on the board' }),
        title: { es: 'Retroalimentación y pistas', en: 'Feedback and hints' },
        body: {
          es: 'Al ejecutar, cada región que falta recibe su propio mensaje. Hay tres pistas por parte, de la más general a la respuesta exacta, y se desbloquea una por intento.',
          en: 'On each run, every missing region gets its own message. There are three hints per part, from general to the exact answer, and one more unlocks after each attempt.',
        },
      },
      {
        shot: D('serious-game', 'd-superado', { es: 'Pantalla de la Medalla Semántica al superar el reto H1, con el robot explicando las medallas del edificio HTML', en: 'Semantic Medal screen after passing challenge H1, with the robot explaining the HTML building medals' }),
        title: { es: 'Medalla del reto', en: 'Challenge medal' },
        body: {
          es: 'Al superar las dos partes llega la Medalla Semántica y el robot explica la dinámica: con las cinco medallas del edificio HTML se gana la llave que abre el edificio CSS. El progreso queda en el navegador, sin cuentas ni servidor.',
          en: 'Passing both parts awards the Semantic Medal, and the robot explains how it works: the five HTML building medals earn the key that opens the CSS building. Progress stays in the browser, with no accounts or server.',
        },
      },
    ],
    mobile: [],
    note: {
      es: 'Capturas y video de la versión más reciente del juego. Algunos personajes del campus llevan el nombre de profesores reales; esos letreros se ocultaron en la grabación.',
      en: 'Screens and video come from the latest build of the game. Some campus characters carry the names of real professors; those name tags were hidden in the recording.',
    },
  },
  {
    slug: 'biocontrol',
    no: '03',
    name: 'BioControl Florida',
    color: '#5ecb9c',
    ink: '#06140d',
    tagline: { es: 'Marcación con reconocimiento facial', en: 'Face recognition time clock' },
    client: { es: 'Alcaldía de Florida, Valle', en: 'Municipality of Florida, Valle' },
    period: { es: '2026', en: '2026' },
    role: { es: 'Frontend: React y TypeScript', en: 'Frontend: React and TypeScript' },
    team: { es: 'Equipo de 2, con Triad Tech Lab', en: 'Team of 2, with Triad Tech Lab' },
    lede: {
      es: 'Un kiosco donde los funcionarios de la alcaldía marcan su entrada y su salida mirando a la cámara, y un panel para que Talento Humano administre al personal y saque reportes. Yo construí el frontend completo: kiosco, login y panel administrativo.',
      en: 'A kiosk where town hall employees clock in and out by looking at a camera, plus a panel where HR manages staff and prints reports. I built the whole frontend: the kiosk, the login and the admin panel.',
    },
    tags: ['React', 'TypeScript', 'Tailwind'],
    stack: [
      { name: 'React 19', icon: 'react' },
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'Vite', icon: 'vitejs' },
      { name: 'Tailwind CSS 4', icon: 'tailwindcss' },
      { name: 'face-api y TensorFlow.js', icon: 'tensorflow' },
      { name: 'WebAuthn' },
      { name: 'Node.js y Express', icon: 'nodejs' },
    ],
    numbers: [
      { value: 21, label: { es: 'archivos en mi primer commit', en: 'files in my first commit' } },
      { value: 3261, label: { es: 'líneas de frontend escritas por mí', en: 'lines of frontend I wrote' } },
      { value: 10, label: { es: 'componentes de React', en: 'React components' } },
      { value: 6, label: { es: 'pantallas', en: 'screens' } },
      { value: 128, label: { es: 'valores por rostro, calculados en el navegador', en: 'values per face, computed in the browser' } },
      { value: 11, label: { es: 'endpoints en la API del sistema', en: 'endpoints in the system’s API' } },
    ],
    numbersNote: {
      es: 'Las líneas salen de mi commit en el repositorio, sin contar el package-lock.',
      en: 'Line counts come from my commit in the repository, excluding package-lock.',
    },
    contributions: [
      {
        title: { es: 'Kiosco de marcación', en: 'Clock-in kiosk' },
        body: {
          es: 'Reloj con la hora oficial, cámara con el recuadro de detección, mensajes de estado mientras reconoce y un sonido de confirmación que se puede silenciar.',
          en: 'A clock with official time, a camera view with the detection box, status messages while it recognizes the face, and a confirmation sound you can mute.',
        },
      },
      {
        title: { es: 'Enrolamiento biométrico', en: 'Biometric enrollment' },
        body: {
          es: 'Captura del rostro con barra de progreso: guarda el vector de 128 valores solo después de 10 detecciones buenas. La foto nunca sale del navegador.',
          en: 'Face capture with a progress bar: it saves the 128-value vector only after 10 good detections. The photo never leaves the browser.',
        },
      },
      {
        title: { es: 'Panel de Talento Humano', en: 'HR panel' },
        body: {
          es: 'Indicadores del día, gestión de funcionarios (tabla en escritorio y tarjetas en el celular) e historial de marcaciones con cuatro filtros.',
          en: 'Daily indicators, staff management (a table on desktop and cards on phones) and a clock-in history with four filters.',
        },
      },
      {
        title: { es: 'Reporte oficial', en: 'Official report' },
        body: {
          es: 'Reporte con membrete de la alcaldía y líneas de firma, listo para imprimir o guardar en PDF.',
          en: 'A report with the town hall letterhead and signature lines, ready to print or save as PDF.',
        },
      },
    ],
    cover: D('biocontrol', 'scan-2', { es: 'Kiosco de BioControl reconociendo un rostro', en: 'BioControl kiosk recognizing a face' }),
    arch: {
      nodes: [
        { es: 'Cámara del kiosco', en: 'Kiosk camera' },
        { es: 'face-api en el navegador', en: 'face-api in the browser' },
        { es: 'Vector de 128 valores', en: '128-value vector' },
        { es: 'API en Express', en: 'Express API' },
        { es: 'Marcación y reporte', en: 'Clock-in and report' },
      ],
      caption: { es: 'La foto nunca sale del navegador: el kiosco calcula el vector del rostro y la API solo compara números contra los funcionarios activos.', en: 'The photo never leaves the browser: the kiosk computes the face vector and the API only compares numbers against active staff.' },
    },
    decisions: [
      { es: 'Reconocer en el navegador con TensorFlow.js evita enviar fotos y funciona con la cámara que ya tiene el kiosco.', en: 'Recognizing in the browser with TensorFlow.js avoids sending photos and works with the kiosk camera.' },
      { es: 'El enrolamiento exige 10 detecciones buenas antes de guardar, para no registrar un rostro movido o a medias.', en: 'Enrollment requires 10 good detections before saving, so a blurry or partial face is never stored.' },
      { es: 'El mismo código de Express corre en local y como función de Vercel.', en: 'The same Express code runs locally and as a Vercel function.' },
    ],
    steps: [
      {
        shot: D('biocontrol', 'd-kiosk', { es: 'Pantalla inicial del kiosco con las opciones huella y rostro', en: 'Kiosk start screen with fingerprint and face options' }),
        title: { es: 'El kiosco', en: 'The kiosk' },
        body: { es: 'Lo primero que ve el funcionario: dos formas de marcar, la hora oficial y el escudo de la entidad.', en: 'What employees see first: two ways to clock in, the official time and the town hall header.' },
      },
      {
        shot: D('biocontrol', 'd-enrolamiento-escaneo', { es: 'Modal de enrolamiento escaneando un rostro con barra de progreso', en: 'Enrollment modal scanning a face with a progress bar' }),
        title: { es: 'Enrolamiento', en: 'Enrollment' },
        body: { es: 'Talento Humano registra al funcionario y captura su rostro. La barra avanza con cada detección buena.', en: 'HR registers the employee and captures their face. The bar moves with every good detection.' },
      },
      {
        shot: D('biocontrol', 'd-dashboard', { es: 'Panel administrativo con indicadores y últimas marcaciones', en: 'Admin panel with indicators and latest clock-ins' }),
        title: { es: 'Panel administrativo', en: 'Admin panel' },
        body: { es: 'Funcionarios registrados, entradas del día, llegadas tarde y asistencia por dependencia.', en: 'Registered staff, today’s entries, late arrivals and attendance by department.' },
      },
      {
        shot: D('biocontrol', 'd-funcionarios', { es: 'Tabla de funcionarios con estado biométrico', en: 'Staff table with biometric status' }),
        title: { es: 'Funcionarios', en: 'Staff' },
        body: { es: 'Búsqueda, filtros por dependencia y estado, y en cada fila si ya tiene rostro o huella registrados.', en: 'Search, filters by department and status, and each row shows whether face or fingerprint is enrolled.' },
      },
      {
        shot: D('biocontrol', 'd-reportes', { es: 'Reporte oficial de marcaciones con membrete', en: 'Official attendance report with letterhead' }),
        title: { es: 'Reporte oficial', en: 'Official report' },
        body: { es: 'El informe para nómina y control interno, con rango de fechas y dependencia.', en: 'The report for payroll and internal control, by date range and department.' },
      },
    ],
    mobile: [
      M('biocontrol', 'm-kiosk', { es: 'Kiosco en el celular', en: 'Kiosk on a phone' }),
      M('biocontrol', 'm-dashboard', { es: 'Panel en el celular', en: 'Admin panel on a phone' }),
      M('biocontrol', 'm-menu', { es: 'Menú lateral abierto en el celular', en: 'Side menu open on a phone' }),
      M('biocontrol', 'm-funcionarios', { es: 'Funcionarios como tarjetas en el celular', en: 'Staff as cards on a phone' }),
    ],
    note: {
      es: 'Capturas con datos de prueba. El rostro es el mío: me enrolé como funcionaria de prueba para mostrar el reconocimiento funcionando.',
      en: 'Screenshots use test data. The face is mine: I enrolled myself as a test employee to show recognition working.',
    },
  },
  {
    slug: 'gestion-documental',
    no: '04',
    name: 'Gestión documental',
    color: '#7da2ff',
    ink: '#070c1a',
    tagline: { es: 'Archivo digital con permisos por cargo', en: 'Document archive with role-based permissions' },
    client: { es: 'Alcaldía de Florida, Valle', en: 'Municipality of Florida, Valle' },
    role: { es: 'Desarrollo full stack', en: 'Full stack development' },
    lede: {
      es: 'Una aplicación para cargar, revisar y aprobar documentos PDF por dependencia. Cada cargo tiene su propia matriz de permisos (ver, escribir, actualizar y borrar) y el administrador aprueba cada documento o lo devuelve con observaciones.',
      en: 'An app to upload, review and approve PDF documents by department. Each role has its own permission matrix (view, write, update, delete) and the administrator approves each document or sends it back with comments.',
    },
    tags: ['PHP', 'PostgreSQL', 'Bootstrap'],
    stack: [
      { name: 'PHP 8.2, MVC propio', icon: 'php' },
      { name: 'PostgreSQL y PDO', icon: 'postgresql' },
      { name: 'PhpSpreadsheet' },
      { name: 'Bootstrap 5', icon: 'bootstrap' },
      { name: 'jQuery y DataTables', icon: 'jquery' },
      { name: 'SweetAlert2' },
      { name: 'OpenSSL (AES-256)' },
    ],
    numbers: [
      { value: 35, label: { es: 'acciones en 10 controladores', en: 'actions across 10 controllers' } },
      { value: 6, label: { es: 'tablas en PostgreSQL', en: 'PostgreSQL tables' } },
      { value: 50, label: { es: 'consultas preparadas', en: 'prepared statements' } },
      { value: 5, label: { es: 'tipos de reporte en Excel', en: 'Excel report types' } },
      { value: 11511, label: { es: 'líneas en total, sin dependencias', en: 'lines in total, without dependencies' } },
    ],
    numbersNote: {
      es: 'Conteos sacados del código fuente del proyecto.',
      en: 'Counts taken from the project’s source code.',
    },
    contributions: [
      {
        title: { es: 'MVC sin framework', en: 'MVC without a framework' },
        body: {
          es: 'Enrutador y autocargador propios, controladores, modelos y vistas. Esa misma base la reutilicé después en el programa de salud.',
          en: 'My own router and autoloader, with controllers, models and views. I later reused the same base for the health program app.',
        },
      },
      {
        title: { es: 'Permisos por cargo y dependencia', en: 'Permissions by role and department' },
        body: {
          es: 'Una matriz editable desde la interfaz que el servidor revisa al subir, ver e importar documentos.',
          en: 'A matrix editable from the UI that the server checks on upload, view and import.',
        },
      },
      {
        title: { es: 'Revisión y aprobación', en: 'Review and approval' },
        body: {
          es: 'La observación y el cambio de estado se guardan en una sola transacción, con rollback si algo falla.',
          en: 'The comment and the status change are saved in one transaction, rolled back if anything fails.',
        },
      },
      {
        title: { es: 'Archivos protegidos', en: 'Protected files' },
        body: {
          es: 'Los PDF se guardan fuera de la carpeta pública y un controlador los entrega después de revisar el tipo de archivo. Rutas y nombres van cifrados con AES-256.',
          en: 'PDFs live outside the public folder and a controller serves them after checking the file type. Paths and names are encrypted with AES-256.',
        },
      },
      {
        title: { es: 'Carga e importación', en: 'Upload and import' },
        body: {
          es: 'Carga de varios archivos arrastrando y soltando, e importación desde la carpeta del escáner de cada dependencia.',
          en: 'Drag-and-drop upload of several files, and import from each department’s scanner folder.',
        },
      },
    ],
    cover: D('gestion-documental', 'd-ver', { es: 'Vista de documentos con tarjetas por estado', en: 'Documents view with status cards' }),
    arch: {
      nodes: [
        { es: 'Funcionario', en: 'Employee' },
        { es: 'Carga de PDF', en: 'PDF upload' },
        { es: 'Permisos por cargo', en: 'Role permissions' },
        { es: 'Archivos cifrados + PostgreSQL', en: 'Encrypted files + PostgreSQL' },
        { es: 'Revisión y aprobación', en: 'Review and approval' },
      ],
      caption: { es: 'Cada carga pasa por la matriz de permisos de su cargo; el archivo se guarda fuera de la carpeta pública y el administrador lo aprueba o lo devuelve.', en: 'Every upload goes through its role permission matrix; the file is stored outside the public folder and the administrator approves it or sends it back.' },
    },
    decisions: [
      { es: 'Sin framework: un enrutador y un autocargador propios mantienen la app liviana para el servidor de la alcaldía.', en: 'No framework: my own router and autoloader keep the app light for the town hall server.' },
      { es: 'La observación y el cambio de estado van en una sola transacción, para que nunca quede un documento a medio revisar.', en: 'The comment and the status change share one transaction, so a document is never left half-reviewed.' },
      { es: 'Rutas y nombres de archivo cifrados con AES-256; los PDF se entregan por un controlador que revisa el tipo de archivo.', en: 'File paths and names are encrypted with AES-256; PDFs are served by a controller that checks the file type.' },
    ],
    steps: [
      {
        shot: D('gestion-documental', 'd-ver', { es: 'Cuadrícula de documentos con estados en revisión, aprobado y con observación', en: 'Document grid with in review, approved and commented states' }),
        title: { es: 'Documentos', en: 'Documents' },
        body: { es: 'Cada documento con su dependencia, quién lo cargó y su estado: en revisión, aprobado o con observación.', en: 'Every document with its department, who uploaded it and its status: in review, approved or commented.' },
      },
      {
        shot: D('gestion-documental', 'd-cargos-permisos', { es: 'Modal con la matriz de permisos de un cargo', en: 'Modal with a role’s permission matrix' }),
        title: { es: 'Matriz de permisos', en: 'Permission matrix' },
        body: { es: 'Para cada cargo se marca qué puede ver, escribir, actualizar o borrar en cada dependencia.', en: 'For each role you choose what it can view, write, update or delete in each department.' },
      },
      {
        shot: D('gestion-documental', 'd-documentos', { es: 'Formulario de carga con tres PDF seleccionados', en: 'Upload form with three selected PDFs' }),
        title: { es: 'Carga de documentos', en: 'Uploading documents' },
        body: { es: 'Se arrastran varios PDF a la vez y se pueden quitar de la lista antes de enviarlos.', en: 'You drop several PDFs at once and can remove any of them before sending.' },
      },
      {
        shot: D('gestion-documental', 'd-ver-estado', { es: 'Modal para aprobar un documento o dejar una observación', en: 'Modal to approve a document or leave a comment' }),
        title: { es: 'Aprobación', en: 'Approval' },
        body: { es: 'El administrador confirma el documento o lo devuelve con una observación para quien lo cargó.', en: 'The administrator confirms the document or returns it with a comment for whoever uploaded it.' },
      },
      {
        shot: D('gestion-documental', 'd-informe', { es: 'Página de informes con filtros y descargas en Excel', en: 'Reports page with filters and Excel downloads' }),
        title: { es: 'Informes', en: 'Reports' },
        body: { es: 'Informes en Excel por cargo, dependencia, estado y actividad de usuarios.', en: 'Excel reports by role, department, status and user activity.' },
      },
    ],
    mobile: [
      M('gestion-documental', 'm-menu', { es: 'Menú lateral en el celular', en: 'Side menu on a phone' }),
      M('gestion-documental', 'm-ver', { es: 'Indicadores de documentos en el celular', en: 'Document indicators on a phone' }),
      M('gestion-documental', 'm-cargos', { es: 'Tarjeta de cargo en el celular', en: 'Role card on a phone' }),
      M('gestion-documental', 'm-documentos', { es: 'Carga de documentos en el celular', en: 'Uploading documents on a phone' }),
    ],
    note: {
      es: 'Capturas con datos de prueba en una copia local; los PDF son documentos de ejemplo.',
      en: 'Screenshots taken with test data on a local copy; the PDFs are sample documents.',
    },
  },
  {
    slug: 'programa-salud',
    no: '05',
    name: 'Sigesalud',
    color: '#f2c14e',
    ink: '#171103',
    tagline: { es: 'Seguimiento de metas de salud pública', en: 'Public health goal tracking' },
    client: { es: 'Alcaldía de Florida, Valle', en: 'Municipality of Florida, Valle' },
    role: { es: 'Desarrollo full stack', en: 'Full stack development' },
    lede: {
      es: 'La secretaría registra cada meta del año con su proyección, carga lo logrado mes a mes y la aplicación calcula el porcentaje de cumplimiento. El reporte del trimestre sale con gráfica y listo para imprimir.',
      en: 'The health office records each yearly goal with its target, enters what was achieved month by month, and the app works out the completion rate. The quarterly report comes out with a chart, ready to print.',
    },
    tags: ['PHP', 'PostgreSQL', 'Chart.js'],
    stack: [
      { name: 'PHP, MVC propio', icon: 'php' },
      { name: 'PostgreSQL y PDO', icon: 'postgresql' },
      { name: 'Chart.js' },
      { name: 'Bootstrap 5', icon: 'bootstrap' },
      { name: 'jQuery y DataTables', icon: 'jquery' },
      { name: 'JavaScript (fetch)', icon: 'javascript' },
    ],
    numbers: [
      { value: 18, label: { es: 'acciones en 7 controladores', en: 'actions across 7 controllers' } },
      { value: 12, label: { es: 'meses por meta, con cálculo automático', en: 'months per goal, calculated automatically' } },
      { value: 4, label: { es: 'trimestres con reporte y gráfica', en: 'quarters with report and chart' } },
      { value: 6761, label: { es: 'líneas en total', en: 'lines in total' } },
    ],
    numbersNote: {
      es: 'Conteos sacados del código fuente del proyecto.',
      en: 'Counts taken from the project’s source code.',
    },
    contributions: [
      {
        title: { es: 'Reporte trimestral', en: 'Quarterly report' },
        body: {
          es: 'Un endpoint en JSON que solo acepta meses válidos y evita la división por cero. Con esos datos, JavaScript arma una ventana de reporte con Chart.js y estilos de impresión.',
          en: 'A JSON endpoint that only accepts valid months and avoids division by zero. With that data, JavaScript builds a report window with Chart.js and print styles.',
        },
      },
      {
        title: { es: 'Registro mensual', en: 'Monthly records' },
        body: {
          es: 'Doce campos por meta y el cálculo del cumplimiento contra la proyección anual.',
          en: 'Twelve fields per goal and the completion rate against the yearly target.',
        },
      },
      {
        title: { es: 'Usuarios y roles', en: 'Users and roles' },
        body: {
          es: 'Administrador y usuario estándar, contraseñas con bcrypt y sesión obligatoria en cada controlador.',
          en: 'Admin and standard users, bcrypt passwords and a required session on every controller.',
        },
      },
      {
        title: { es: 'Alertas propias', en: 'Custom alerts' },
        body: {
          es: 'Una pequeña librería de alertas y confirmaciones basada en promesas, con los mensajes en español.',
          en: 'A small promise-based alert and confirm library, with messages in Spanish.',
        },
      },
    ],
    cover: D('programa-salud', 'd-reporte-popup', { es: 'Reporte trimestral con gráfica de barras', en: 'Quarterly report with a bar chart' }),
    arch: {
      nodes: [
        { es: 'Secretaría de Salud', en: 'Health office' },
        { es: 'Metas y valores mensuales', en: 'Goals and monthly values' },
        { es: 'PostgreSQL', en: 'PostgreSQL' },
        { es: 'Endpoint JSON', en: 'JSON endpoint' },
        { es: 'Reporte con Chart.js', en: 'Chart.js report' },
      ],
      caption: { es: 'La secretaría carga lo logrado cada mes; un endpoint arma el trimestre y el navegador dibuja el reporte listo para imprimir.', en: 'The office enters each month of results; an endpoint builds the quarter and the browser draws a print-ready report.' },
    },
    decisions: [
      { es: 'Reutilicé la base MVC de gestión documental, así el segundo sistema salió más rápido y con la misma estructura.', en: 'I reused the MVC base from the document app, so the second system shipped faster with the same structure.' },
      { es: 'El endpoint solo acepta meses válidos y evita la división por cero al calcular el porcentaje.', en: 'The endpoint only accepts valid months and avoids division by zero when computing the percentage.' },
      { es: 'El reporte se arma en el navegador con Chart.js y estilos de impresión, sin generar PDF en el servidor.', en: 'The report is built in the browser with Chart.js and print styles, with no server-side PDF.' },
    ],
    steps: [
      {
        shot: D('programa-salud', 'd-datos', { es: 'Tabla de seguimiento de metas con valores por mes', en: 'Goal tracking table with monthly values' }),
        title: { es: 'Seguimiento de metas', en: 'Goal tracking' },
        body: { es: 'Todas las metas del año con sus valores mes a mes, la proyección y el porcentaje cumplido.', en: 'Every goal of the year with its monthly values, the target and the completion rate.' },
      },
      {
        shot: D('programa-salud', 'd-editar', { es: 'Modal para editar los valores mensuales de una meta', en: 'Modal to edit a goal’s monthly values' }),
        title: { es: 'Valores mensuales', en: 'Monthly values' },
        body: { es: 'Un formulario con los doce meses. Al guardar, se recalcula el cumplimiento.', en: 'A form with the twelve months. Saving recalculates the completion rate.' },
      },
      {
        shot: D('programa-salud', 'd-reportes', { es: 'Configuración del reporte trimestral', en: 'Quarterly report settings' }),
        title: { es: 'Configurar el reporte', en: 'Setting up the report' },
        body: { es: 'Se elige el año y el trimestre, o tres meses sueltos.', en: 'You pick the year and quarter, or any three months.' },
      },
      {
        shot: D('programa-salud', 'd-reporte-popup', { es: 'Reporte trimestral con totales y gráfica comparativa', en: 'Quarterly report with totals and a comparison chart' }),
        title: { es: 'Reporte trimestral', en: 'Quarterly report' },
        body: { es: 'Totales, una gráfica por mes y el detalle por meta, listo para imprimir.', en: 'Totals, a chart per month and the detail per goal, ready to print.' },
      },
      {
        shot: D('programa-salud', 'd-login', { es: 'Pantalla de inicio de sesión con el escudo del municipio', en: 'Login screen with the municipal coat of arms' }),
        title: { es: 'Inicio de sesión', en: 'Login' },
        body: { es: 'Acceso con usuario y contraseña, y el escudo del municipio.', en: 'Username and password login, with the municipal coat of arms.' },
      },
    ],
    mobile: [
      M('programa-salud', 'm-login', { es: 'Inicio de sesión en el celular', en: 'Login on a phone' }),
      M('programa-salud', 'm-home', { es: 'Inicio del sistema en el celular', en: 'Home screen on a phone' }),
      M('programa-salud', 'm-datos', { es: 'Tabla de metas en el celular', en: 'Goals table on a phone' }),
      M('programa-salud', 'm-reportes', { es: 'Configuración del reporte en el celular', en: 'Report settings on a phone' }),
    ],
    note: {
      es: 'Capturas con datos de prueba en una copia local.',
      en: 'Screenshots taken with test data on a local copy.',
    },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug)!;
export const nextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};
