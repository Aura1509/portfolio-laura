import type { APIRoute } from 'astro';

const ai = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot'];

export const GET: APIRoute = ({ site, url }) =>
  new Response(
    [...ai.map((bot) => `User-agent: ${bot}`), 'Allow: /', '', 'User-agent: *', 'Allow: /', '', `Sitemap: ${new URL('/sitemap.xml', site ?? url).href}`, ''].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  );
