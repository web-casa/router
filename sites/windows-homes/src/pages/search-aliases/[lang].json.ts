import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { buildAliasMap } from '../../lib/search-aliases';

export const getStaticPaths = (() => [{ params: { lang: 'en' } }, { params: { lang: 'zh' } }]) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const pages = await getCollection('docs', (entry) => entry.id.startsWith(`${params.lang}/`));
  const map = buildAliasMap(
    pages.map((page) => ({
      title: page.data.title,
      aliases: page.data.aliases,
      errorCodes: page.data.errorCodes,
      dllNames: page.data.dllNames,
      symptoms: page.data.symptoms,
    })),
  );
  return new Response(JSON.stringify(map), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
