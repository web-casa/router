/** Structured data nodes for the download pages, built from the same catalogue the pages render. */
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

function applicationCategory(item: DownloadItem): string {
  if (item.kind === 'image') return 'OperatingSystem';
  if (item.kind === 'driver') return 'DriverApplication';
  return 'UtilitiesApplication';
}

export function downloadSchemaNodes(id: string, pageUrl: string): Record<string, unknown>[] {
  const match = /^(en|zh)\/downloads(?:\/(\w+))?$/.exec(id);
  if (!match || match[2] === 'get') return [];
  const lang = match[1] as 'en' | 'zh';
  const inLanguage = lang === 'zh' ? 'zh-CN' : 'en';
  if (!match[2]) {
    return [
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        url: pageUrl,
        inLanguage,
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
      '@type': 'ItemList',
      '@id': `${pageUrl}#downloads`,
      url: pageUrl,
      inLanguage,
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: item.noDownload
          ? {
              '@type': 'WebPage',
              name: item.name[lang],
              url: item.url,
              description: item.notes[lang],
            }
          : {
              '@type': 'SoftwareApplication',
              name: item.name[lang],
              url: item.url,
              applicationCategory: applicationCategory(item),
              operatingSystem: 'Windows',
              processorRequirements: item.arch.join(', '),
              publisher: { '@type': 'Organization', name: item.vendor },
              description: item.notes[lang],
            },
      })),
    },
  ];
}
