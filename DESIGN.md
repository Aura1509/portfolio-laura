---
name: "Escritorio con aurora"
description: "Laura Salazar's portfolio as her computer at night: an aurora wallpaper, a menu bar and a dock, one dark glass window per section, a 360 carousel of her projects turned by the scroll, and her chibi self walking a thread of light and pointing at her work."
colors:
  bg: "#050912"
  ink: "#eef2f9"
  ink-2: "#c3cdde"
  ink-3: "#8e9bb3"
  line: "rgb(255 255 255 / 0.08)"
  line-2: "rgb(255 255 255 / 0.15)"
  glass: "rgb(12 18 31 / 0.74)"
  glass-2: "rgb(255 255 255 / 0.045)"
  glass-3: "rgb(255 255 255 / 0.08)"
  mint: "#5effc8"
  mint-2: "#a8ffe1"
  mint-ink: "#03140f"
  highlight: "rgb(94 255 200 / 0.16)"
  bubble-bg: "#ffffff"
  bubble-ink: "#0c1424"
  aurora-hero: ["#33f0ac", "#6f5cff"]
  aurora-journey: ["#38d2ff", "#5b6dff"]
  aurora-pack: ["#a77bff", "#ff5fa2"]
  aurora-about: ["#ff7eb6", "#7c5cff"]
  aurora-camp: ["#33f0ac", "#ff5fa2"]
  project-sire: "#ff7a59"
  project-serious-game: "#b8a1ff"
  project-biocontrol: "#5ecb9c"
  project-gestion-documental: "#7da2ff"
  project-sigesalud: "#f2c14e"
typography:
  sans: "Geist Variable"
  mono: "Geist Mono Variable"
  name: "clamp(54px, 6.6vw, 98px) / 0.94, weight 720, tracking -0.05em"
  h2: "clamp(28px, 3.2vw, 40px), weight 680, tracking -0.035em"
  body: "16px / 1.55; ledes 17px / 1.6"
  small: "12.5 to 14.5px"
radii:
  window: 14px
  media: 10px
  button: 10px
  chip: 8px
  dock: 18px
---

# Escritorio con aurora

Laura chose this direction (idea 6 of the second round) over the valley landscape. The page is her computer at night. Everything she wants a recruiter to see opens as a window on that desktop, and the desktop itself is quiet: a sky with an aurora that changes color with what is on screen.

## Principles

- The windows are the content and stay readable everywhere: dark glass at 74% with a 26 px blur, so the aurora tints them but never fights the text.
- One accent. Mint (`#5effc8`) is for the main action, active states and the thread. Project colors appear only as small dots, number badges, taglines and in the aurora.
- The OS metaphor is used where it helps (title bars, the dock saying where you are, the clock, file paths) and never as a game the visitor has to learn: every window is a normal section of a scrolling page.

## Wallpaper

- `src/scripts/desk/aurora.ts`: one fragment shader on a half-size canvas. Three curtains with a thin bright lower edge, fine rays rising from it and brighter stretches along their length; color `a` at the edge, `b` above. About 40 frames a second; nothing runs while the tab is hidden.
- Colors follow the section under the middle of the screen (`palettes` in `src/data/desk.ts`). In Proyectos, `a` is the color of the project in front. Colors ease over about a second, so jumps never flash.
- CSS stars on top with `mix-blend-mode: screen`, fading toward the bottom. Without WebGL a painted CSS aurora stays.

## Chrome

- Menu bar (34 px, fixed): her toon's face and name at left, the five sections, the ES/EN switch and the live clock in Cali time (Geist Mono). The section on screen gets a soft pill. Below 1024 px the links move into a sheet behind a menu button.
- Dock (fixed, bottom center): Inicio (her face), Proyectos, Experiencia, Herramientas, Sobre mí, Contacto, then the CV and GitHub after a divider. The folder, terminal, notes and PDF icons come from her first design. Hover lifts and grows an icon with a tooltip; the current section gets a white dot. On phones the GitHub icon and the divider drop out.

## Window

- `Window.astro`: title bar of 38 px with the three dots, the title centered and a file path at right (`~/laura/...`, Geist Mono, hidden on phones); the section heading lives inside the window.
- Windows rise in once (opacity and 36 px with a 0.975 scale, 700 to 900 ms, strong ease-out).

## Sections

- Bienvenida: the window (up to 820 px, sharing a centred column of up to 1560 px with the toon, 1.25 to 0.75) at left with "Hola, soy", her name on two lines, the role in mint, the pitch, the facts line in mono and two buttons; her animated toon stands on the desktop at right; three desktop icons (CV, Proyectos, GitHub) in the left column. On phones the toon stands above the window.
- Proyectos: a sidebar (heading, lede, the five projects with numbered badges) and the main area. The ring holds ten screens, two per project, alternating so the neighbours of the front one are always other projects; each screen is a small window with the project's name and dot. Under it, arrows and numbers float over the stage. Under that, the details of the project in front: number, client and period in mono, name, tagline in the project's color, summary, role and team, up to six stack chips plus a "+N" chip, three screenshots that open large, the media note and the links (the full case, and "Probar el juego" for the serious game).
- Experiencia: intro at left; at right a timeline of jobs and studies with year, a "Hoy" or "Estudio" tag, role and period, and bullets.
- Herramientas: tools in two groups with their Devicon logo and the projects where each one was used; the AWS learning note in a dashed amber box. Black logos are inverted with a hue rotation so their colors survive.
- Sobre mí: her real photo and the paragraphs with highlighted phrases, then the facts.
- Contacto: "Hablemos", the email with a copy button, the CV and GitHub buttons, and the footer under the window.
- Case pages (`/projects/<slug>/`, in Spanish `/es/proyectos/<slug>/`; English is the default language at the root): the same desktop with the project's color in the aurora. Windows for the head, the video with chapters and credits, screen by screen, what she did with how it works, decisions and numbers, SIRE's 24 reports and monthly commits, the phone screens, and the next project.

## The carousel

- It is never tied to the scroll: arrows, numbers, the list, a drag (a face width turns one face, a flick carries on) and the arrow keys turn it; it settles with `expo.out` in 0.85 s on the nearest face of that project.
- Both faces of each project carry its video. The face in front plays it muted and looped from the beginning (its opening screen first) once the ring has rested 260 ms. Its bar (pause, back five seconds, seek) shows only while the mouse moves over the video (it sleeps two seconds after the last move, even with the mouse resting there, and half a second after it leaves), while the mouse is on the bar itself, after a tap on a touch screen, or with keyboard focus inside it (a mouse click never leaves it pinned: its buttons let go of the focus); a paused video shows a small play badge instead; a paused video stays paused until play. Faces darken with their angle and those beyond 118 degrees hide.
- When the project in front changes, Laura's line changes with it (the main area's `data-say`), so she tells what she did in each one; a new project also cuts short a line she was saying after a click, and on phones her short bubble is measured again for the new words. She stays beside the projects window until 7% before its section ends, so she keeps talking while the details are read.

## The screenshot viewer

- Any picture with `data-zoom` opens large in one shared dialog (`ZoomViewer.astro`). Pictures of the same set (`data-zoom-group`: a project's three shots, a case page's screens, its phone screens) are a step away with the round arrows on the sides (at the bottom on phones), the arrow keys or a sideways swipe, wrapping at the ends; the caption and the count ("2 / 3") sit under the picture. The neighbours load ahead. Esc, the close button or a click outside closes it.

## Laura

- The big toon of the welcome window melts into the chibi as the page scrolls (`src/scripts/toon/hero.ts`, `handoff.ts`).
- The chibi has Kevin's mini proportions: the head about half her height, a short body.
- From 1024 px she walks the thread in a lane (`--lane`, 170 to 250 px): the left one, or the right one in the sections marked `sec--right`, whose window moves left to make room. Where the thread crosses over she follows it behind the windows (the thread and she sit under them), and in a lane she points with the arm toward the page at the `[data-spot]` crossing the middle of the screen, saying its `data-say` in a bubble above her head. Below 1024 px she walks in from the right edge wherever there is free room, in front of the page, and says the short line.
- Hovering her makes her smile with both eyes closed and hop; a click also gets a short line of her own. Neither toon ever winks one eye (their wink() is a two-eyed smile), and the chibi never raises her hanging arm to wave (on the chibi it folds oddly beside the big head).
- The bubble: white, 16 px corners, Geist 500 at 14 px, a small square tail, a soft shadow; it types its text in.
- The thread: a 2.4 px mint-white line with a 9 px mint glow under it (a second path, no filter), the route ahead dotted, the tip a small ringed dot. It runs down one lane, then crosses to the other behind the windows (from 18% above one section's end to 18% into the next; 7% after the tall projects window) in one soft S whose two handles each reach half its height, leaving and joining each lane tangent to it, so every turn is as round as the crossing is tall, and its bends never swing more than 36 px past their anchors.

## Motion

- Strong ease-out (`cubic-bezier(0.23, 1, 0.32, 1)`) for entrances and presses; buttons press to 0.97.
- Smooth scroll with Lenis; everything scroll-driven reads the same scroll in the GSAP ticker.
- With reduced motion: no smooth scroll, the aurora draws one still frame per change, windows appear without rising, the carousel jumps between projects and videos wait for play.

## Don't

- No landscapes or scenery in the wallpaper; the sky and the aurora only.
- No second accent color for actions; project colors never fill buttons.
- No condensed or quirky display faces; Geist carries everything.
- No text over the aurora without a window or a strong shadow under it.
- No numbers without their source, no faces or names of real people other than Laura in the media (the thesis advisors are named only as "tres directores").
