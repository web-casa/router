import type { SiteMeta } from '@fleet/docs-kit';
import fleet from '../../fleet.config.json';

const base = fleet.sites.find((site) => site.id === 'mcpdev-org');
if (!base) throw new Error('mcpdev-org missing from fleet.config.json');

const zh = (label: string) => ({ 'zh-CN': label });

/**
 * One group per area. Pages inside a group come from `autogenerate`, ordered by
 * `sidebar.order` in frontmatter; an area joins the sidebar once it has pages.
 */
const meta = {
  ...base,
  customCss: [
    '@fontsource-variable/geist',
    '@fontsource-variable/geist-mono',
    './src/styles/theme.css',
  ],
  components: {
    Head: './src/components/Head.astro',
    PageTitle: './src/components/PageTitle.astro',
    Footer: './src/components/Footer.astro',
    Search: './src/components/Search.astro',
  },
  starlight: {
    favicon: '/favicon.svg',
  },
  sidebar: [
    { label: 'Learn MCP', translations: zh('概念'), items: [{ autogenerate: { directory: 'learn' } }] },
    {
      label: 'Build a server',
      translations: zh('开发 Server'),
      // Explicit per-language groups: autogenerate would label them with the folder name ("ts").
      items: [
        { slug: 'server' },
        { label: 'TypeScript', translations: zh('TypeScript'), items: [{ autogenerate: { directory: 'server/ts' } }] },
        { label: 'Python', translations: zh('Python'), items: [{ autogenerate: { directory: 'server/python' } }] },
        { label: 'Java', translations: zh('Java'), items: [{ autogenerate: { directory: 'server/java' } }] },
        { label: 'Go', translations: zh('Go'), items: [{ autogenerate: { directory: 'server/go' } }] },
      ],
    },
    { label: 'MCP Apps', translations: zh('MCP Apps'), items: [{ autogenerate: { directory: 'apps' } }] },
    { label: 'Debug', translations: zh('调试'), items: [{ autogenerate: { directory: 'debug' } }] },
    { label: 'Error catalog', translations: zh('错误大全'), items: [{ autogenerate: { directory: 'errors' } }] },
    { label: 'Clients', translations: zh('客户端接入'), items: [{ autogenerate: { directory: 'clients' } }] },
    { label: 'Migrate', translations: zh('版本迁移'), items: [{ autogenerate: { directory: 'migrate' } }] },
    { label: 'Deploy and auth', translations: zh('部署与鉴权'), items: [{ autogenerate: { directory: 'deploy' } }] },
    { label: 'Spec guide', translations: zh('规范导读'), items: [{ autogenerate: { directory: 'spec' } }] },
    { label: 'Tools', translations: zh('工具'), items: [{ autogenerate: { directory: 'tools' } }] },
  ],
} as SiteMeta;

export default meta;
