const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const marks = (s: string) => esc(s).replace(/\[\[(.+?)\]\]/g, '<mark class="hl" data-hl>$1</mark>');

export const fmt = (n: number, lang: 'es' | 'en') => n.toLocaleString(lang === 'es' ? 'es-CO' : 'en-US');

export const stampDate = (d: Date, lang: 'es' | 'en') => {
  const mon = d.toLocaleDateString(lang === 'es' ? 'es-CO' : 'en-US', { month: 'short' }).replace('.', '').slice(0, 3).toUpperCase();
  return `${String(d.getDate()).padStart(2, '0')} ${mon} ${d.getFullYear()}`;
};

export function bars(seed: string, count = 46) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const out: { x: number; w: number }[] = [];
  let x = 0;
  for (let i = 0; i < count; i++) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
    const w = 1 + ((h >>> 3) % 3);
    const gap = 1 + ((h >>> 9) % 2);
    out.push({ x, w });
    x += w + gap;
  }
  return { rects: out, width: x };
}
