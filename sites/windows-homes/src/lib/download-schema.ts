/** Structured data for the download pages, built from the same catalogue the pages render. */
import {
  downloadFaq,
  labDownloads,
  windowsClientDownloads,
  windowsServerDownloads,
  windowsToolDownloads,
  type DownloadItem,
} from '../data/downloads';

const lists: Record<string, DownloadItem[]> = {
  windows: windowsClientDownloads,
  server: windowsServerDownloads,
  tools: windowsToolDownloads,
  lab: labDownloads,
};

export function downloadJsonLd(id: string, pageUrl: string): object[] {
  const match = /^(en|zh)\/downloads(?:\/(\w+))?$/.exec(id);
  if (!match || match[2] === 'get') return [];
  const lang = match[1] as 'en' | 'zh';
  if (!match[2]) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        url: pageUrl,
        inLanguage: lang,
        mainEntity: downloadFaq.map((f) => ({
          '@type': 'Question',
          name: f.q[lang],
          acceptedAnswer: { '@type': 'Answer', text: f.a[lang] },
        })),
      },
    ];
  }
  const items = lists[match[2]];
  if (!items) return [];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      url: pageUrl,
      inLanguage: lang,
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'SoftwareApplication',
          name: item.name[lang],
          url: item.url,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Windows',
          processorRequirements: item.arch.join(', '),
          publisher: { '@type': 'Organization', name: item.vendor },
          description: item.notes[lang],
        },
      })),
    },
  ];
}
