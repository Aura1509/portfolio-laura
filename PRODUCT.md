# Product

<!-- impeccable:product-schema 1 -->

Inferred on 2026-11-30 from the repository, Laura's CV and her written brief. She asked not to be asked questions in this round ("no me pidas opiniones o preguntas, hazlo"), so no interview ran; facts marked (inferred) are waiting for her confirmation.

## Platform

web

## Users

- Recruiters and hiring managers looking for a full stack developer (PHP with Symfony and Laravel, JavaScript with React, PostgreSQL), in Colombia and for remote roles. They skim on desktop and phone and decide in seconds whether to open a case study. (inferred)
- Technical interviewers who open a project to check what she really built: stack, decisions, her own part, and numbers with their source. (inferred)

## Product Purpose

Laura Salazar's personal portfolio. It exists to get her interviews by showing real systems she built, with video, screenshots and numbers taken from Git history, in Spanish and English. Success is a visitor who remembers her, understands what she builds, and writes to her or downloads the CV.

## Positioning

She builds the internal systems people use to do their jobs (SIRE for Universidad del Valle, systems for the municipality of Florida, Valle del Cauca) and, as her thesis, a Web 3D serious game for learning HTML, CSS and JavaScript. Few portfolios can show both institutional back office work and a 3D learning game made by the same person.

## Operating Context

- Static site: Astro 5, GSAP and Lenis. Spanish at `/`, English at `/en/`. Case studies at `/proyectos/<slug>` and `/en/projects/<slug>`.
- Hosting: Vercel project `laura-salazar`. Source to be published at github.com/Aura1509/portfolio-laura under her account.
- Visitors arrive from a CV, LinkedIn or GitHub link, mostly on desktop, often on phones. (inferred)

## Capabilities and Constraints

- Contact without forms: copy email, GitHub, CV PDF (`public/files/Laura-Salazar-CV.pdf`). Her phone number stays off the site even though it is on the CV.
- Every number shown carries its source; no invented clients, metrics or testimonials.
- Content must work with `prefers-reduced-motion`, on phones and without WebGL.

## Brand Commitments

From her brief on 2026-11-30, as it stands after two rounds:
- A computer desktop, not a landscape: she turned down the "Un día en el Valle" landscape and chose idea 6, a desktop at night with an aurora wallpaper, a dock at the bottom like her first design, and one window per section.
- Projects in a 360 carousel that moves as the page scrolls, with each project's summary, role, stack, screenshots and links shown the way Kevin Trujillo's portfolio shows them.
- The same scroll behavior as Kevin's portfolio: a line drawn by the scroll, and her chibi self walking down it, pointing naturally with her hand at what is on screen, with speech bubbles ("aquí usé..., hice..."). The chibi keeps Kevin's mini proportions (big head, short body).
- Her animated toon greets visitors in the first view.
- Bilingual ES/EN with a switch.
- She asked that fonts and speech bubbles look clean and professional; the first mockups' condensed display face and bubbles did not.

## Evidence on Hand

- `src/data/projects.ts`: SIRE, BioControl, Gestión documental and Sigesalud, with stack, contributions and Git-sourced numbers.
- `src/data/demos.ts` and `public/media/<project>/`: videos and WebP screenshots of each system with test data.
- Serious game: github.com/Aura1509/serious-game-frontend, live at aura1509.github.io/serious-game-frontend (thesis, sole developer). Its video and screenshots are in `public/media/serious-game/`.
- CV (Nov 2026): Universidad del Valle full stack developer (Feb 2025 to now), academic software developer (Nov 2025 to Jun 2026), J.O Design full stack developer (May 2023 to Feb 2025); Systems Engineering (graduating 2027-1), Information Systems Technologist (2018 to 2022); Spanish native, English B1; AWS basics; reading.
- No screenshots exist of the J.O Design WordPress work; do not fake them.

## Product Principles

1. Evidence over adjectives: show the system working and say what she did.
2. Spectacle serves reading: the desktop is the stage, every window stays legible at every scroll position.
3. Her voice is first person, plain and concrete, in both languages.
4. Fast first view: content is visible from the first second, with no loading screen.

## Accessibility & Inclusion

Text passes WCAG AA contrast over whatever the background shows behind it; full keyboard use; reduced motion shows a calm static scene with all content.
