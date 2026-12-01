import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { mountTrail } from './trail';
import { mountAurora, type Aurora } from './aurora';
import { mountProjects } from './projects';
import { mountLauraHero } from '../toon/hero';
import { mountLauraRider } from '../toon/rider';
import { palettes } from '../../data/desk';

gsap.registerPlugin(ScrollTrigger);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lang = (document.body.dataset.lang === 'en' ? 'en' : 'es') as 'es' | 'en';
const main = document.querySelector<HTMLElement>('[data-main]')!;
const MENU_H = 34;

// ---------- smooth scroll: Lenis runs first in the ticker, so everything reads the same scroll ----------

let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000), false, true);
  gsap.ticker.lagSmoothing(0);
}

const scrollToEl = (el: Element, immediate = false) => {
  const offset = el.id === 'inicio' ? 0 : -(MENU_H + 14);
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset, duration: 1.4, immediate });
  else el.scrollIntoView({ behavior: immediate || reduced ? 'auto' : 'smooth' });
};

// ---------- menu sheet, anchors and language ----------

const menu = document.querySelector<HTMLElement>('[data-menu]');
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-btn]');
const menuLabel = document.querySelector<HTMLElement>('[data-menu-label]');
const setMenu = (open: boolean) => {
  if (!menu || !menuBtn) return;
  menu.toggleAttribute('data-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  if (menuLabel) menuLabel.textContent = (open ? menuLabel.dataset.openLabel : menuLabel.dataset.closedLabel) ?? '';
};
menuBtn?.addEventListener('click', () => setMenu(!menu?.hasAttribute('data-open')));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});
document.addEventListener('click', (e) => {
  if (menu?.hasAttribute('data-open') && !(e.target as Element).closest('[data-menu], [data-menu-btn]')) setMenu(false);
});

const currentSectionId = () => {
  const mid = innerHeight * 0.45;
  let best = '';
  for (const s of document.querySelectorAll<HTMLElement>('main section[id]')) {
    const r = s.getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) best = s.id;
  }
  return best;
};

document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a');
  if (!a) return;
  if (a.hasAttribute('data-lang-switch')) {
    // keep the visitor at the same place in the other language
    const id = currentSectionId();
    if (id && id !== 'inicio') {
      e.preventDefault();
      location.href = `${a.getAttribute('href')}#${id}`;
    }
    return;
  }
  const href = a.getAttribute('href');
  if (!href || !href.startsWith('#') || href.length < 2) return;
  const el = document.getElementById(href.slice(1));
  if (!el) return;
  e.preventDefault();
  setMenu(false);
  scrollToEl(el);
  history.replaceState(null, '', href);
});

if (location.hash.length > 1) {
  const el = document.getElementById(location.hash.slice(1));
  if (el) requestAnimationFrame(() => setTimeout(() => scrollToEl(el, true), 60));
}

// ---------- where we are: the menu bar, the dock and the aurora follow it ----------

const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')];
const dockItems = [...document.querySelectorAll<HTMLAnchorElement>('[data-dock-item]')];
const sections = [...document.querySelectorAll<HTMLElement>('main section[data-sec]')];
let current = '';
let projectColor = '';
const wall = document.querySelector<HTMLElement>('.wall');

const markCurrent = (id: string) => {
  if (id === current) return;
  current = id;
  for (const a of navLinks) a.setAttribute('aria-current', String(a.getAttribute('href')?.endsWith(`#${id}`) ?? false));
  for (const a of dockItems) a.setAttribute('aria-current', String(a.dataset.dockItem === id));
};

// ---------- rising windows ----------

const riseIo = new IntersectionObserver(
  (entries) => {
    for (const en of entries) {
      if (en.isIntersecting) {
        en.target.classList.add('is-in');
        riseIo.unobserve(en.target);
      }
    }
  },
  { rootMargin: '0px 0px -10% 0px' }
);
document.querySelectorAll('[data-rise]').forEach((el) => riseIo.observe(el));

// ---------- welcome: the name rises, Laura waves, then hands over to the rider ----------

const heroEl = document.querySelector<HTMLElement>('[data-laura-hero]');
const hero = heroEl ? mountLauraHero(heroEl, { reduced }) : null;
const heroLines = document.querySelectorAll('[data-hero-line]');
if (!reduced && heroLines.length) {
  gsap.set(heroLines, { yPercent: 110 });
  gsap.set('[data-hero-fade]', { opacity: 0, y: 14 });
  gsap
    .timeline({ defaults: { ease: 'expo.out' }, delay: 0.15 })
    .from('.win--welcome', { opacity: 0, y: 30, scale: 0.97, duration: 1 }, 0)
    .to(heroLines, { yPercent: 0, duration: 1.15, stagger: 0.08 }, 0.15)
    .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 0.85, stagger: 0.06 }, 0.4)
    .from('[data-hero-figure]', { opacity: 0, y: 50, duration: 1.3 }, 0.25)
    .from('.desk-icon', { opacity: 0, y: 10, duration: 0.6, stagger: 0.06 }, 0.6);
}
if (heroEl) {
  ScrollTrigger.create({
    trigger: '#inicio',
    start: 'top top',
    end: 'bottom 25%',
    onUpdate: (s) => hero?.leave(s.progress),
  });
}

// ---------- the thread and Laura walking it ----------

const rider = mountLauraRider({ main, lang, reduced });
mountTrail(main, { reduced, onTip: (s) => rider.feed(s) });

// ---------- the aurora ----------

const canvas = document.querySelector<HTMLCanvasElement>('[data-aurora]');
let aurora: Aurora | null = null;
const paletteFor = (id: string, sec?: HTMLElement) => {
  if (sec?.dataset.sec === 'projects' && projectColor) return { a: projectColor, b: palettes.projectB };
  if (sec?.dataset.sec === 'project') return { a: sec.dataset.color ?? palettes.hero.a, b: palettes.projectB };
  const key = (sec?.dataset.sec ?? 'hero') as keyof typeof palettes;
  const p = palettes[key];
  return typeof p === 'object' ? p : palettes.hero;
};
if (canvas) {
  const start = () => {
    const first = paletteFor('', sections[0]);
    aurora = mountAurora(canvas, { reduced, a: first.a, b: first.b });
    if (aurora) requestAnimationFrame(() => wall?.classList.add('is-gl'));
  };
  if ('requestIdleCallback' in window) (window as any).requestIdleCallback(start, { timeout: 500 });
  else setTimeout(start, 100);
}

// ---------- projects ----------

let lastPal = '';
let lastY = -1;
const projSec = document.querySelector<HTMLElement>('[data-projects]');
const projects = projSec
  ? mountProjects(projSec, {
      reduced,
      onActive: (_k, color) => {
        projectColor = color;
        lastPal = '';
      },
    })
  : null;

// ---------- every frame ----------

gsap.ticker.add(() => {
  projects?.update();
  const y = scrollY;
  if (y === lastY && lastPal) return;
  lastY = y;
  // the section under the middle of the screen
  const mid = innerHeight * 0.5;
  let sec: HTMLElement | undefined;
  for (const s of sections) {
    const r = s.getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) {
      sec = s;
      break;
    }
  }
  if (sec) markCurrent(sec.id === 'inicio' ? 'inicio' : sec.id);
  const pal = paletteFor(sec?.id ?? '', sec);
  const key = `${pal.a}${pal.b}`;
  if (key !== lastPal) {
    lastPal = key;
    aurora?.setPalette(pal.a, pal.b);
  }
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  aurora?.setShift((-y / max) * 0.1);
});

// ---------- on small screens the dock steps aside while reading down and returns going up ----------

const dock = document.querySelector<HTMLElement>('[data-dock]');
const small = matchMedia('(max-width: 1023px)');
let dockY = scrollY;
let ctaInView = false;
const placeDock = () => {
  if (!dock) return;
  const y = scrollY;
  const atEnd = y + innerHeight >= document.documentElement.scrollHeight - 80;
  if (!small.matches) dock.classList.remove('is-away');
  else if (ctaInView) dock.classList.add('is-away');
  else if (y < 120 || atEnd) dock.classList.remove('is-away');
  else if (y > dockY + 6) dock.classList.add('is-away');
  else if (y < dockY - 6) dock.classList.remove('is-away');
  dockY = y;
};
// on phones the dock waits until the welcome buttons are out of sight, so it never covers them
const cta = document.querySelector('.welcome__actions');
if (cta) {
  new IntersectionObserver(
    ([e]) => {
      ctaInView = e.isIntersecting;
      placeDock();
    },
    { rootMargin: '0px 0px -8px 0px' }
  ).observe(cta);
}
addEventListener('scroll', placeDock, { passive: true });
dock?.addEventListener('focusin', () => dock.classList.remove('is-away'));

// ---------- the clock: Cali time in the menu bar ----------

const clock = document.querySelector<HTMLElement>('[data-clock]');
if (clock) {
  const fmt = new Intl.DateTimeFormat(lang === 'es' ? 'es-CO' : 'en-US', {
    timeZone: 'America/Bogota',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const tickClock = () => {
    const parts = fmt.formatToParts(new Date());
    const get = (t: string) => parts.find((p) => p.type === t)?.value.replace('.', '') ?? '';
    clock.textContent = lang === 'es' ? `${get('weekday')} ${get('day')} ${get('month')}  ${get('hour')}:${get('minute')}` : `${get('weekday')} ${get('month')} ${get('day')}  ${get('hour')}:${get('minute')}`;
  };
  tickClock();
  setInterval(tickClock, 15000);
}

// ---------- case pages: videos play on screen, chapters, progress ----------

const canWebm = document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== '';
for (const box of document.querySelectorAll<HTMLElement>('[data-player]')) {
  const video = box.querySelector('video')!;
  const btn = box.querySelector<HTMLButtonElement>('[data-play]');
  const bar = box.querySelector<HTMLElement>('[data-progress]');
  const chapters = [...(box.parentElement?.querySelectorAll<HTMLButtonElement>('[data-chapters] button') ?? [])];
  let userPaused = false;
  const load = () => {
    if (video.src) return;
    video.src = canWebm && video.dataset.webm ? video.dataset.webm : video.dataset.src!;
  };
  const setIcon = () => {
    const on = !video.paused;
    btn?.querySelector('[data-icon-play]')?.toggleAttribute('hidden', on);
    btn?.querySelector('[data-icon-pause]')?.toggleAttribute('hidden', !on);
    btn?.setAttribute('aria-label', (on ? btn.dataset.labelPause : btn.dataset.labelPlay) ?? '');
  };
  video.addEventListener('play', setIcon);
  video.addEventListener('pause', setIcon);
  video.addEventListener('timeupdate', () => {
    if (bar && video.duration) bar.style.transform = `scaleX(${video.currentTime / video.duration})`;
    let cur = 0;
    chapters.forEach((c, i) => {
      if (video.currentTime >= Number(c.dataset.t) - 0.05) cur = i;
    });
    chapters.forEach((c, i) => c.setAttribute('aria-current', String(i === cur)));
  });
  btn?.addEventListener('click', () => {
    load();
    if (video.paused) {
      userPaused = false;
      video.play().catch(() => {});
    } else {
      userPaused = true;
      video.pause();
    }
  });
  chapters.forEach((c) =>
    c.addEventListener('click', () => {
      load();
      const goTo = () => {
        video.currentTime = Number(c.dataset.t);
        userPaused = false;
        video.play().catch(() => {});
      };
      if (video.readyState >= 1) goTo();
      else video.addEventListener('loadedmetadata', goTo, { once: true });
    })
  );
  if (!reduced) {
    new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) {
          load();
          if (!userPaused) video.play().catch(() => {});
        } else video.pause();
      },
      { threshold: 0.45 }
    ).observe(box);
  }
}

// ---------- screenshots open large, with the rest of their set a step away ----------

const dialog = document.querySelector<HTMLDialogElement>('[data-zoom-dialog]');
const zoomFig = dialog?.querySelector<HTMLElement>('[data-zoom-fig]');
const zoomCap = dialog?.querySelector<HTMLElement>('[data-zoom-cap]');
const zoomCount = dialog?.querySelector<HTMLElement>('[data-zoom-count]');
let gallery: { src: string; alt: string }[] = [];
let zoomAt = 0;
let dialogImg: HTMLImageElement | null = null;
let swipedAt = 0;
const showShot = (i: number) => {
  if (!dialog || !zoomFig || !gallery.length) return;
  const n = gallery.length;
  zoomAt = ((i % n) + n) % n;
  const g = gallery[zoomAt];
  if (!dialogImg) {
    dialogImg = document.createElement('img');
    dialogImg.decoding = 'async';
    dialogImg.addEventListener('load', () => dialogImg?.classList.remove('is-loading'));
    zoomFig.prepend(dialogImg);
  }
  if (dialogImg.getAttribute('src') !== g.src) {
    dialogImg.classList.add('is-loading');
    dialogImg.src = g.src;
  }
  dialogImg.alt = g.alt;
  if (zoomCap) zoomCap.textContent = g.alt;
  if (zoomCount) zoomCount.textContent = n > 1 ? `${zoomAt + 1} / ${n}` : '';
  dialog.toggleAttribute('data-single', n < 2);
  // the neighbours load ahead, so a step is instant
  if (n > 1) for (const d of [1, -1]) new Image().src = gallery[(zoomAt + d + n) % n].src;
};
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-zoom]');
  if (!b || !dialog) return;
  const group = b.dataset.zoomGroup;
  const set = group ? [...document.querySelectorAll<HTMLElement>(`[data-zoom][data-zoom-group="${CSS.escape(group)}"]`)] : [b];
  gallery = set.map((x) => ({ src: x.dataset.zoom!, alt: x.dataset.zoomAlt ?? '' }));
  showShot(Math.max(0, set.indexOf(b)));
  if (!dialog.open) dialog.showModal();
  lenis?.stop();
});
dialog?.querySelectorAll<HTMLButtonElement>('[data-zoom-step]').forEach((btn) => btn.addEventListener('click', () => showShot(zoomAt + Number(btn.dataset.zoomStep))));
dialog?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    showShot(zoomAt + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
// a sideways swipe steps too
let swipe = { x: 0, y: 0, id: -1 };
dialog?.addEventListener('pointerdown', (e) => (swipe = { x: e.clientX, y: e.clientY, id: e.pointerId }));
dialog?.addEventListener('pointerup', (e) => {
  if (e.pointerId !== swipe.id || gallery.length < 2) return;
  const dx = e.clientX - swipe.x;
  const dy = e.clientY - swipe.y;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    swipedAt = performance.now();
    showShot(zoomAt + (dx < 0 ? 1 : -1));
  }
});
dialog?.addEventListener('close', () => lenis?.start());
dialog?.addEventListener('click', (e) => {
  if (e.target === dialog && performance.now() - swipedAt > 300) dialog.close();
});

// ---------- the toolbox: a project chip lights up the tools used in it ----------

for (const box of document.querySelectorAll<HTMLElement>('[data-toolbox]')) {
  const tiles = [...box.querySelectorAll<HTMLElement>('[data-projects]')];
  const chips = [...box.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const f = chip.dataset.filter ?? '';
      for (const c of chips) c.setAttribute('aria-pressed', String(c === chip));
      box.toggleAttribute('data-filtering', !!f);
      box.style.setProperty('--fc', chip.style.getPropertyValue('--c') || '#5effc8');
      for (const t of tiles) t.classList.toggle('is-used', !!f && (t.dataset.projects ?? '').split(' ').includes(f));
    });
  }
}

// ---------- copy the email ----------

for (const b of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  const state = b.parentElement?.querySelector<HTMLElement>('[data-copy-state]');
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy!);
      if (state) state.textContent = b.dataset.copied ?? '';
      setTimeout(() => state && (state.textContent = ''), 2600);
    } catch {
      location.href = `mailto:${b.dataset.copy}`;
    }
  });
}
