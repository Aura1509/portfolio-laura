import type { L } from '../i18n/ui';

export const person = {
  name: 'Laura Salazar',
  fullName: 'Laura Isabel Salazar Bueno',
  email: 'lauraisabelsalazarbueno@gmail.com',
  github: 'https://github.com/Aura1509',
  githubHandle: 'Aura1509',
  linkedin: 'https://www.linkedin.com/in/laura-salazar-b02870275/',
  cv: '/files/Laura-Salazar-CV.pdf',
};

export const hero = {
  role: { es: 'Desarrolladora full stack en Cali', en: 'Full stack developer in Cali, Colombia' } as L,
  lede: {
    es: 'Llevo 3 años haciendo aplicaciones web con PHP (Symfony y Laravel), JavaScript y PostgreSQL. Desde febrero de 2025 trabajo en SIRE, el sistema con el que la Universidad del Valle administra el recaudo de su estampilla.',
    en: 'I have spent 3 years building web applications with PHP (Symfony and Laravel), JavaScript and PostgreSQL. Since February 2025 I have worked on SIRE, the system Universidad del Valle uses to collect the public levy that funds it.',
  } as L,
  facts: { es: 'Cali, Colombia · UTC−5 · Español nativo · Inglés B1', en: 'Cali, Colombia · UTC−5 · Native Spanish · English B1' } as L,
  pitch: {
    es: 'PHP con Symfony y Laravel, JavaScript con React, y PostgreSQL. Construyo los sistemas internos de una universidad y una alcaldía.',
    en: 'PHP with Symfony and Laravel, JavaScript with React, and PostgreSQL. I build the internal systems of a university and a town hall.',
  } as L,
  form: {
    title: { es: 'Hoja de vida', en: 'Résumé' } as L,
    code: { es: 'Formato HV-01', en: 'Form CV-01' } as L,
    fields: [
      { label: { es: 'Nombre', en: 'Name' }, value: { es: 'Laura Isabel Salazar Bueno', en: 'Laura Isabel Salazar Bueno' } },
      { label: { es: 'Cargo', en: 'Role' }, value: { es: 'Desarrolladora full stack', en: 'Full stack developer' } },
      { label: { es: 'Ciudad', en: 'City' }, value: { es: 'Cali, Colombia', en: 'Cali, Colombia' } },
      { label: { es: 'Experiencia', en: 'Experience' }, value: { es: '3 años', en: '3 years' } },
      { label: { es: 'Hoy', en: 'Now' }, value: { es: 'SIRE, Universidad del Valle', en: 'SIRE, Universidad del Valle' } },
    ] as { label: L; value: L }[],
    stack: ['PHP', 'Symfony', 'Laravel', 'JavaScript', 'React', 'PostgreSQL'],
  },
};

export const about = {
  heading: { es: 'Sobre mí', en: 'About me' } as L,
  paragraphs: [
    {
      es: 'Soy tecnóloga en Sistemas de Información de la Universidad del Valle y estoy terminando Ingeniería de Sistemas en la misma universidad. Empecé en J.O Design haciendo sitios en WordPress y plantillas con Bootstrap, y ahí mismo pasé a construir [[módulos completos con Laravel y React]] para la plataforma de una universidad internacional.',
      en: 'I hold a technology degree in Information Systems from Universidad del Valle and I am finishing Systems Engineering at the same university. I started at J.O Design building WordPress sites and Bootstrap templates, and moved on to [[full modules in Laravel and React]] for an international university platform.',
    },
    {
      es: 'Hoy mi trabajo diario es [[SIRE]]: formularios con validaciones en el cliente y en el servidor, consultas y migraciones en PostgreSQL y, sobre todo, reportes. En 2026 hice [[24 reportes nuevos]] para el módulo de recaudo, todos con exportación a Excel y PDF.',
      en: 'Today my daily work is [[SIRE]]: forms validated on both client and server, PostgreSQL queries and migrations and, above all, reports. In 2026 I built [[24 new reports]] for the collections module, all of them exportable to Excel and PDF.',
    },
    {
      es: 'Me gusta construir las herramientas que otras personas usan para hacer su trabajo: el funcionario que marca su entrada, la secretaría que sube un documento, la persona de recaudos que necesita un reporte a fin de mes.',
      en: 'I like building the tools other people use to get their own work done: the employee clocking in, the office uploading a document, the person in collections who needs a report at the end of the month.',
    },
  ] as L[],
  facts: [
    {
      label: { es: 'Formación', en: 'Education' },
      value: {
        es: 'Ingeniería de Sistemas, Univalle (grado en 2027-1). Tecnología en Sistemas de Información, Univalle (2018–2022).',
        en: 'Systems Engineering, Univalle (graduating 2027). Information Systems Technology, Univalle (2018–2022).',
      },
    },
    { label: { es: 'Idiomas', en: 'Languages' }, value: { es: 'Español nativo. Inglés B1, lo estudio en Learn English Academy.', en: 'Native Spanish. English B1, currently studying at Learn English Academy.' } },
    { label: { es: 'Aprendiendo ahora', en: 'Learning now' }, value: { es: 'AWS: EC2, Lambda y S3.', en: 'AWS: EC2, Lambda and S3.' } },
    { label: { es: 'Fuera del código', en: 'Away from code' }, value: { es: 'Leer.', en: 'Reading.' } },
  ] as { label: L; value: L }[],
};

export const projectsIntro = {
  heading: { es: 'Proyectos', en: 'Projects' } as L,
  lede: {
    es: 'Cuatro sistemas para la Universidad del Valle y la Alcaldía de Florida, en el Valle del Cauca. Cada uno tiene su página con capturas, stack, números y lo que hice yo.',
    en: 'Four systems for Universidad del Valle and the municipality of Florida, Valle del Cauca. Each one has its own page with screenshots, stack, numbers and what I built.',
  } as L,
  columns: {
    no: { es: 'No.', en: 'No.' },
    project: { es: 'Proyecto', en: 'Project' },
    client: { es: 'Para', en: 'For' },
    stack: { es: 'Stack', en: 'Stack' },
  } as Record<string, L>,
};

export const experience = {
  heading: { es: 'Experiencia', en: 'Experience' } as L,
  jobs: [
    {
      org: 'Universidad del Valle',
      role: { es: 'Desarrolladora full stack', en: 'Full stack developer' },
      period: { es: 'Feb 2025 – hoy', en: 'Feb 2025 – present' },
      points: [
        {
          es: 'Construyo módulos de SIRE con Symfony, Doctrine y JavaScript: formularios, validaciones en cliente y servidor, y la suite de reportes del módulo de recaudo.',
          en: 'I build SIRE modules with Symfony, Doctrine and JavaScript: forms, client and server validation, and the reporting suite of the collections module.',
        },
        {
          es: 'Escribo consultas y migraciones en PostgreSQL y corrijo errores de migración de datos. 29 de las 46 migraciones del proyecto son mías.',
          en: 'I write PostgreSQL queries and migrations and fix data migration errors. 29 of the project’s 46 migrations are mine.',
        },
        {
          es: 'Paso historias de usuario a requisitos técnicos y matrices de prueba. Trabajo con GitLab: 88 merge requests revisadas por el equipo.',
          en: 'I turn user stories into technical requirements and test matrices. I work in GitLab: 88 merge requests reviewed by the team.',
        },
      ] as L[],
    },
    {
      org: 'Universidad del Valle',
      role: { es: 'Desarrolladora de software académica', en: 'Academic software developer' },
      period: { es: 'Nov 2025 – jun 2026', en: 'Nov 2025 – Jun 2026' },
      points: [
        {
          es: 'Califiqué proyectos web de estudiantes en HTML, CSS y JavaScript (sobre todo React) y les di retroalimentación técnica.',
          en: 'I graded student web projects in HTML, CSS and JavaScript (mostly React) and gave them technical feedback.',
        },
        {
          es: 'Revisé diseños en Figma y acompañé a estudiantes en programación orientada a objetos, diseño de interfaces y pruebas.',
          en: 'I reviewed Figma designs and helped students with object-oriented programming, interface design and testing.',
        },
      ] as L[],
    },
    {
      org: 'J.O Design',
      role: { es: 'Desarrolladora full stack', en: 'Full stack developer' },
      period: { es: 'May 2023 – feb 2025', en: 'May 2023 – Feb 2025' },
      points: [
        {
          es: 'Desarrollé módulos nuevos con Laravel, React y MySQL para la plataforma de una universidad internacional.',
          en: 'I built new modules with Laravel, React and MySQL for an international university platform.',
        },
        {
          es: 'Hice y mantuve sitios en WordPress para varios clientes, y plantillas web con HTML, CSS y Bootstrap 5.',
          en: 'I built and maintained WordPress sites for several clients, plus web templates in HTML, CSS and Bootstrap 5.',
        },
      ] as L[],
    },
  ],
  otherWork: {
    es: 'De los sitios en WordPress y las plantillas de J.O Design no tengo capturas para mostrar aquí. Con gusto te cuento de ellos en una entrevista.',
    en: 'I have no screenshots of the WordPress sites and templates from J.O Design to show here. I am happy to walk you through them in an interview.',
  } as L,
};

export const stack = {
  heading: { es: 'Herramientas', en: 'Tools' } as L,
  lede: {
    es: 'Lo que uso en el trabajo y en mis proyectos. Lo más fuerte: PHP con Symfony y Laravel, JavaScript y PostgreSQL.',
    en: 'What I use at work and in my projects. My strongest: PHP with Symfony and Laravel, JavaScript and PostgreSQL.',
  } as L,
  groups: [
    { name: { es: 'Backend', en: 'Backend' }, items: [['PHP', 'php'], ['Symfony', 'symfony'], ['Laravel', 'laravel'], ['Node.js', 'nodejs'], ['Express', 'express']] },
    { name: { es: 'Frontend', en: 'Frontend' }, items: [['JavaScript', 'javascript'], ['TypeScript', 'typescript'], ['React', 'react'], ['Three.js', 'threejs'], ['Vue.js', 'vuejs'], ['HTML', 'html5'], ['CSS', 'css3'], ['Sass', 'sass'], ['Bootstrap', 'bootstrap'], ['Tailwind CSS', 'tailwindcss'], ['jQuery', 'jquery']] },
    { name: { es: 'Bases de datos', en: 'Databases' }, items: [['PostgreSQL', 'postgresql'], ['MySQL', 'mysql']] },
    { name: { es: 'Trabajo diario', en: 'Daily tools' }, items: [['Git', 'git'], ['GitLab', 'gitlab'], ['GitHub', 'github'], ['Docker', 'docker'], ['Webpack', 'webpack'], ['Vite', 'vitejs'], ['Jest', 'jest'], ['Figma', 'figma'], ['WordPress', 'wordpress']] },
  ] as { name: L; items: [string, string][] }[],
  learning: {
    label: { es: 'Aprendiendo ahora', en: 'Learning now' } as L,
    body: { es: 'AWS: EC2, Lambda y S3', en: 'AWS: EC2, Lambda and S3' } as L,
    stamp: { es: 'En curso', en: 'In progress' } as L,
  },
};

export const contact = {
  heading: { es: 'Contacto', en: 'Contact' } as L,
  lede: {
    es: 'Si estás armando un equipo y crees que encajo, escríbeme. Hablo español y estoy mejorando mi inglés (B1).',
    en: 'If you are building a team and think I could fit, write to me. I speak Spanish and I am improving my English (B1).',
  } as L,
  formTitle: { es: 'Concepto de quien revisa', en: 'Reviewer’s decision' } as L,
  formHint: { es: 'Marca una opción', en: 'Pick one' } as L,
  interview: {
    label: { es: 'Agendar una entrevista', en: 'Schedule an interview' } as L,
    stamp: { es: 'Pasa a entrevista', en: 'Next: interview' } as L,
    subject: { es: 'Entrevista con Laura Salazar', en: 'Interview with Laura Salazar' } as L,
  },
  keep: {
    label: { es: 'Guardar la hoja de vida', en: 'Keep the CV' } as L,
    stamp: { es: 'Archivada', en: 'Filed' } as L,
  },
  emailLabel: { es: 'Correo', en: 'Email' } as L,
  githubLabel: { es: 'GitHub', en: 'GitHub' } as L,
  cityLabel: { es: 'Ciudad', en: 'City' } as L,
};
