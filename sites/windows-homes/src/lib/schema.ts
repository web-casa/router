/** Single unified `@graph` JSON-LD builder for every WinBook route. */
import { downloadSchemaNodes } from './download-schema';
import { firstHref, pageKind, trail } from './page';
import { AREAS, areaOf } from './shell';

type SidebarEntry = { type: 'link' | 'group'; label: string; href?: string; isCurrent?: boolean; entries?: SidebarEntry[] };

export interface PageSchemaInput {
  id: string;
  locale: 'en' | 'zh';
  site: URL;
  pathname: string;
  title: string;
  description?: string;
  lastVerifiedAt?: string;
  lastUpdated?: Date;
  ogImage: string;
  sidebar: SidebarEntry[];
}

export function buildPageGraph(input: PageSchemaInput): Record<string, unknown> {
  const { id, locale, site, pathname, title, description, lastVerifiedAt, lastUpdated, ogImage, sidebar } = input;
  const zh = locale === 'zh';
  const inLanguage = zh ? 'zh-CN' : 'en';
  const pageUrl = new URL(pathname, site).href;
  const orgId = `${site.origin}/#organization`;
  const siteId = `${site.origin}/#website`;
  const kind = pageKind(id);

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': orgId,
      name: 'WinBook',
      url: site.origin,
    },
    {
      '@type': 'WebSite',
      '@id': siteId,
      name: 'WinBook',
      url: site.origin,
      inLanguage: ['en', 'zh-CN'],
      publisher: { '@id': orgId },
    },
  ];

  // BreadcrumbList mirrors PageTitle.astro's visible breadcrumb trail.
  const area = AREAS.find((a) => a.key === areaOf(id));
  const rawCrumbs = trail(sidebar)
    .slice(area && ['windows', 'server', 'hardware'].includes(area.key) ? 1 : 0)
    .map((g) => ({ label: g.label, href: firstHref(g) }));
  if (kind !== 'home' && (area || rawCrumbs.length > 0)) {
    const items: Array<{ name: string; item: string }> = [
      { name: zh ? '主页' : 'Home', item: new URL(`/${locale}/`, site).href },
    ];
    if (area) {
      items.push({ name: zh ? area.zh : area.en, item: new URL(`/${locale}/${area.key}/`, site).href });
    }
    for (const c of rawCrumbs) {
      if (c.href) items.push({ name: c.label, item: new URL(c.href, site).href });
    }
    if (items[items.length - 1]?.item !== pageUrl) {
      items.push({ name: title, item: pageUrl });
    }
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: items.map((entry, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: entry.name,
        item: entry.item,
      })),
    });
  }

  const dateModified = lastVerifiedAt ?? lastUpdated?.toISOString().slice(0, 10);

  if (kind === 'article') {
    graph.push({
      '@type': 'TechArticle',
      '@id': `${pageUrl}#article`,
      headline: title,
      ...(description ? { description } : {}),
      inLanguage,
      url: pageUrl,
      image: ogImage,
      ...(dateModified ? { dateModified } : {}),
      author: { '@id': orgId },
      publisher: { '@id': orgId },
      isPartOf: { '@id': siteId },
      mainEntityOfPage: pageUrl,
    });
  } else {
    graph.push({
      '@type': kind === 'hub' ? 'CollectionPage' : 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: title,
      ...(description ? { description } : {}),
      inLanguage,
      url: pageUrl,
      ...(dateModified ? { dateModified } : {}),
      isPartOf: { '@id': siteId },
    });
  }

  graph.push(...downloadSchemaNodes(id, pageUrl));

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
