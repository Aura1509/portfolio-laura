import { demos } from '../data/demos';
import { routeOrder } from '../data/desk';
import { live, projects, sireReports, type Project } from '../data/projects';
import { about, experience, hero, person, stack } from '../data/site';
import { paths } from '../i18n/ui';
import { plain } from './seo';
import { fmt } from './text';

const list = () => routeOrder.flatMap((slug) => projects.filter((p) => p.slug === slug));

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const intro = (site: URL) => {
  const at = (path: string) => new URL(path, site).href;
  return [
    `# ${person.name}`,
    '',
    `> ${person.name}: ${hero.role.en}. ${plain(hero.lede.en)}`,
    '',
    `- Full name: ${person.fullName}`,
    '- Based in: Cali, Colombia (UTC−5)',
    ...about.facts.map((f) => `- ${f.label.en}: ${f.value.en}`),
    `- Email: ${person.email}`,
    `- GitHub: ${person.github}`,
    `- LinkedIn: ${person.linkedin}`,
    `- CV (PDF): ${at(person.cv)}`,
    `- Portfolio: ${at(paths.home('en'))} (English) and ${at(paths.home('es'))} (Spanish)`,
  ];
};

const skills = () => stack.groups.map((g) => `- ${g.name.en}: ${g.items.map(([name]) => name).join(', ')}`);

const summary = (p: Project) =>
  `${p.tagline.en}. For: ${p.client.en}.${p.period ? ` Period: ${p.period.en}.` : ''} Role: ${p.role.en}. Stack: ${p.stack.map((s) => s.name).join(', ')}.`;

export const llmsIndex = (site: URL) => {
  const at = (path: string) => new URL(path, site).href;
  return [
    ...intro(site),
    '',
    '## Projects',
    '',
    ...list().map((p) => `- [${p.name}](${at(paths.project('en', p.slug))}): ${summary(p)}`),
    '',
    '## Experience',
    '',
    ...experience.jobs.map((j) => `- ${j.role.en}, ${j.org} (${j.period.en})`),
    '',
    '## Skills',
    '',
    ...skills(),
    '',
    '## Optional',
    '',
    `- [Full profile in one file](${at('/llms-full.txt')}): about, experience and every case study with its stack, decisions and numbers`,
    `- [Portafolio en español](${at(paths.home('es'))})`,
    '',
  ].join('\n');
};

const caseStudy = (site: URL, p: Project) => {
  const at = (path: string) => new URL(path, site).href;
  const demo = demos[p.slug];
  const out = [
    `### ${p.name}: ${p.tagline.en}`,
    '',
    `- Page: ${at(paths.project('en', p.slug))} (Spanish: ${at(paths.project('es', p.slug))})`,
    `- For: ${p.client.en}`,
    ...(p.period ? [`- Period: ${p.period.en}`] : []),
    `- Role: ${p.role.en}`,
    ...(p.team ? [`- Team: ${p.team.en}`] : []),
    `- Stack: ${p.stack.map((s) => s.name).join(', ')}`,
    ...(live[p.slug] ? [`- Live: ${live[p.slug]}`] : []),
    '',
    plain(p.lede.en),
    '',
    '#### What I built',
    '',
    ...p.contributions.map((c) => `- **${c.title.en}**: ${plain(c.body.en)}`),
  ];
  if (p.arch) out.push('', '#### Architecture', '', p.arch.nodes.map((n) => n.en).join(' → '), '', plain(p.arch.caption.en));
  if (p.decisions?.length) out.push('', '#### Technical decisions', '', ...p.decisions.map((d) => `- ${plain(d.en)}`));
  if (p.numbers.length) {
    out.push('', '#### Numbers', '', ...p.numbers.map((n) => `- ${n.prefix ?? ''}${fmt(n.value, 'en')}${n.suffix ?? ''} ${plain(n.label.en)}`));
    if (p.numbersNote) out.push('', `Source: ${p.numbersNote.en}`);
  }
  if (p.slug === 'sire') out.push('', '#### Reports I built in 2026', '', ...sireReports.map((r) => `- ${r.en}`));
  out.push('', '#### Screen by screen', '', ...p.steps.map((s) => `- **${s.title.en}**: ${plain(s.body.en)}`));
  if (demo) {
    out.push('', `#### Video (${clock(demo.total)}): ${at(demo.src)}`, '', ...demo.chapters.map((c) => `- ${clock(c.t)} ${c.label.en}`));
    if (demo.note) out.push('', `Note: ${demo.note.en}.`);
  }
  return out;
};

export const llmsFull = (site: URL) =>
  [
    ...intro(site),
    '',
    '## About',
    '',
    ...about.paragraphs.flatMap((para) => [plain(para.en), '']),
    '## Experience',
    '',
    ...experience.jobs.flatMap((j) => [`### ${j.role.en}, ${j.org} (${j.period.en})`, '', ...j.points.map((pt) => `- ${plain(pt.en)}`), '']),
    plain(experience.otherWork.en),
    '',
    '## Skills',
    '',
    ...skills(),
    '',
    '## Projects',
    '',
    ...list().flatMap((p) => [...caseStudy(site, p), '']),
  ].join('\n');
