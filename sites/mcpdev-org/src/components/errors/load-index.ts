import { getCollection, render } from 'astro:content';
import type { ErrorIndexEntry } from '../../lib/error-match';
import { categoryOf } from './categories';

/** Every error page in one language, with its match rules and causes resolved to heading text. */
export async function loadErrorIndex(lang: string): Promise<ErrorIndexEntry[]> {
  const pages = await getCollection(
    'docs',
    (entry) => entry.id.startsWith(`${lang}/errors/`) && entry.data.pageType === 'error',
  );
  const index: ErrorIndexEntry[] = [];
  for (const page of pages) {
    const id = page.id.slice(`${lang}/errors/`.length);
    const url = `/${lang}/errors/${id}/`;
    const { headings } = await render(page);
    index.push({
      id,
      title: page.data.title,
      url,
      category: categoryOf(id),
      order: page.data.sidebar?.order,
      patterns: page.data.match?.patterns ?? [],
      regex: page.data.match?.regex ?? [],
      causes: page.data.causes.map((cause) => {
        const slug = cause.anchor.replace(/^#/, '');
        const heading = headings.find((h) => h.slug === slug);
        if (!heading) throw new Error(`${page.id}: cause anchor #${slug} matches no heading`);
        return { label: heading.text, href: `${url}#${slug}`, likelihood: cause.likelihood };
      }),
    });
  }
  return index.sort((a, b) => a.id.localeCompare(b.id));
}
