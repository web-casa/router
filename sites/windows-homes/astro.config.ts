import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import type { AstroIntegration } from 'astro';
import { createDocsConfig } from '@fleet/docs-kit';
import meta from './site.meta';
import { REDIRECTS } from './src/data/redirects';
import { indexable, siteConfig } from './src/lib/site';

function winbookWorkerIntegration(): AstroIntegration {
  return {
    name: 'winbook-worker',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const templatePath = fileURLToPath(new URL('./src/worker.template.txt', import.meta.url));
        const template = await readFile(templatePath, 'utf8');
        const out = template
          .replace('__DOMAIN__', JSON.stringify(siteConfig.domain))
          .replace('__INDEXABLE__', String(indexable))
          .replace('__REDIRECTS__', JSON.stringify(REDIRECTS, null, 2));
        const dest = path.join(fileURLToPath(dir), '_worker.js');
        await writeFile(dest, out, 'utf8');
      },
    },
  };
}

const config = createDocsConfig(meta, {
  alias: {
    '@components': fileURLToPath(new URL('./src/components', import.meta.url)),
    '@lib': fileURLToPath(new URL('./src/lib', import.meta.url)),
  },
});

export default {
  ...config,
  integrations: [...(config.integrations ?? []), winbookWorkerIntegration()],
};
