import type { APIRoute } from 'astro';
import { llmsFull } from '../lib/llms';

export const GET: APIRoute = ({ site, url }) => new Response(llmsFull(site ?? url), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
