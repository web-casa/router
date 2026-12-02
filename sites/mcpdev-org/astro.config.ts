import { fileURLToPath } from 'node:url';
import { createDocsConfig } from '@fleet/docs-kit';
import meta from './site.meta';

export default createDocsConfig(meta, {
  alias: {
    '@components': fileURLToPath(new URL('./src/components', import.meta.url)),
    '@lib': fileURLToPath(new URL('./src/lib', import.meta.url)),
    '@data': fileURLToPath(new URL('./src/data', import.meta.url)),
    // Page code is imported from the runnable projects, never copied (MCP_DOCS_PLAN.md ADR-034).
    '@examples': fileURLToPath(new URL('../../examples/mcp', import.meta.url)),
  },
});
