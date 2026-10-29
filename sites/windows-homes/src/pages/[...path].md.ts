import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { toMarkdown } from '../lib/markdown';

/** Every doc page as Markdown at its URL + `.md` (`/en/windows/install/clean.md`). */
export const getStaticPaths: GetStaticPaths = async () => {
  const docs = await getCollection('docs');
  return docs
    .filter((d) => d.id.split('/')[0] === 'en' || d.id.split('/')[0] === 'zh')
    .map((d) => ({ params: { path: d.id }, props: { entry: d } }));
};

export const GET: APIRoute = ({ props, site }) => {
  const entry = props.entry as Awaited<ReturnType<typeof getCollection<'docs'>>>[number];
  const locale = entry.id.split('/')[0];
  const url = new URL(`/${entry.id}/`, site).href;
  const body = toMarkdown(entry.body ?? '', entry.data as never, { locale, url });
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
