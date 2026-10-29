import type { APIRoute } from 'astro';
import { llms } from '../llms.txt';

export const GET: APIRoute = async ({ site }) =>
  new Response(await llms('zh', site!), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
