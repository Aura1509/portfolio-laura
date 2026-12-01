# Portafolio de Laura Salazar

El portafolio es el escritorio de un computador de noche: una aurora boreal se mueve en el fondo de pantalla, cada sección se abre como una ventana, el dock de abajo marca en cuál vas y la versión chibi de Laura baja por un hilo de luz a la izquierda señalando con la mano lo que construyó y contándolo en una viñeta. Los cinco proyectos giran en un carrusel 360 a medida que haces scroll. Español en `/` e inglés en `/en/`.

Hecho con Astro 5, GSAP (ScrollTrigger), Lenis y WebGL (sin librerías 3D).

## Correrlo

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run preview  # sirve dist/
```

Necesita Node 22.12 o superior.

## Cómo está armado

- `src/layouts/Desk.astro`: el documento, el fondo de pantalla, la barra de menú y el dock.
- `src/components/desk/`: las ventanas. `DeskHome.astro` junta la página (bienvenida, proyectos, experiencia, herramientas, sobre mí y contacto) y `CaseStudy.astro` es la página completa de cada proyecto. `Window.astro` es el marco de ventana que usan todas.
- `src/components/desk/Projects.astro`: la ventana de proyectos. Diez pantallas en un anillo (dos por proyecto) y, debajo, el resumen, el rol, el stack, tres capturas y los enlaces del proyecto que queda al frente.
- `src/scripts/desk/projects.ts`: el carrusel. En pantallas de al menos 1200 x 760 la ventana se queda quieta y el scroll gira el anillo, un proyecto por paso; en el resto se gira con las flechas, los números, arrastrando o con el teclado. El video del proyecto al frente se reproduce cuando el anillo se detiene.
- `src/scripts/desk/aurora.ts`: la aurora del fondo, un shader de WebGL a media resolución. Sus colores siguen la sección y, en proyectos, el color del proyecto al frente.
- `src/scripts/desk/trail.ts`: el hilo de luz que se dibuja con el scroll en la columna izquierda, con el resto del camino punteado adelante. Pasa por anclas invisibles (`data-trail`) y le entrega la punta a Laura.
- `src/scripts/desk/main.ts`: scroll suave, el menú y el dock según la sección, el reloj con la hora de Cali, los videos de las páginas de proyecto, el visor de capturas y el botón de copiar correo.
- `src/scripts/toon/` y `src/components/avatar/`: Laura animada. La grande de la bienvenida saluda y mueve la cabeza hacia el mouse; la chibi camina por el hilo, señala lo marcado con `data-spot` y dice el texto de `data-say`.
- `src/styles/desk.css`: colores, tipografía (Geist y Geist Mono) y todos los componentes.

## Dónde se editan los textos

- `src/data/desk.ts`: los textos de la barra, el dock y las ventanas, el orden de los proyectos, lo que dice Laura en cada proyecto y los colores de la aurora por sección.
- `src/data/site.ts`: datos de contacto, bienvenida, sobre mí, experiencia y herramientas.
- `src/data/projects.ts`: cada proyecto (para qué sirve, lo que hice, cómo funciona, decisiones, números con su fuente, capturas).
- `src/data/demos.ts`: el video de cada proyecto y sus capítulos.

En los párrafos, `[[texto]]` marca una frase con el resaltador.

## Imágenes y videos

- `public/media/<proyecto>/`: capturas en WebP (escritorio 2000 px, celular 780 px) y el video de cada sistema.
- `public/media/laura/toon/`: las capas del personaje animado (la grande y la chibi).
- `public/media/laura/`: la foto.
- `public/icons/`: logos de Devicon (licencia MIT).
- `public/files/Laura-Salazar-CV.pdf`: la hoja de vida que se descarga.

Las capturas se tomaron en copias locales de cada sistema con datos de prueba.

## Accesibilidad

Con `prefers-reduced-motion` no hay scroll suave, la aurora se queda quieta, el carrusel salta de un proyecto al otro sin girar y todo el contenido aparece completo. Sin WebGL queda una aurora pintada con CSS. Todo se puede usar con teclado: el carrusel gira con las flechas cuando tiene el foco.

## Publicarlo

Cualquier hosting estático sirve. En Vercel: framework Astro, comando `npm run build`, salida `dist`.
