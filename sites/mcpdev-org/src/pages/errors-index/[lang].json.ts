import type { APIRoute, GetStaticPaths } from 'astro';
import { loadErrorIndex } from '../../components/errors/load-index';

export const getStaticPaths = (() => [{ params: { lang: 'en' } }, { params: { lang: 'zh' } }]) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) =>
  new Response(JSON.stringify(await loadErrorIndex(params.lang!)), {
    headers: { 'content-type': 'application/json' },
  });
