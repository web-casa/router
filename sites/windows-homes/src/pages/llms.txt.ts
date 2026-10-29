import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { AREAS } from '../lib/shell';

/**
 * llms.txt (https://llmstxt.org): what the site is, then every English page by area, linking the
 * Markdown version. Chinese pages are listed at /zh/llms.txt.
 */
export async function llms(locale: 'en' | 'zh', site: URL) {
  const zh = locale === 'zh';
  const docs = (await getCollection('docs')).filter((d) => d.id.startsWith(`${locale}/`) && d.id !== locale);
  const area = (id: string) => id.split('/')[1];
  const md = (id: string) => new URL(`/${id}.md`, site).href;
  const line = (d: (typeof docs)[number]) =>
    `- [${d.data.title}](${md(d.id)})${d.data.description ? `: ${d.data.description}` : ''}`;
  const sections = AREAS.map((a) => {
    const pages = docs.filter((d) => area(d.id) === a.key).sort((x, y) => x.id.localeCompare(y.id));
    return pages.length ? `## ${zh ? a.zh : a.en}\n\n${pages.map(line).join('\n')}` : '';
  }).filter(Boolean);
  const head = zh
    ? `# Windows.Homes\n\n> Windows 11、Windows Server 与 PC 硬件的任务文档。每页标注测试所用的版本号、证据等级和风险等级；实验室页面在 Proxmox VE 虚拟机或物理机上复现。独立站点，与 Microsoft 无关。\n\n每个页面都有 Markdown 版本：在页面地址后加 \`.md\`。英文索引：${new URL('/llms.txt', site).href}`
    : `# Windows.Homes\n\n> Task docs for Windows 11, Windows Server and PC hardware. Every page states the build, evidence grade and risk level it was tested at; lab pages are reproduced on Proxmox VE VMs or physical machines. An independent site, not affiliated with Microsoft.\n\nEvery page has a Markdown version: add \`.md\` to its URL. Chinese index: ${new URL('/zh/llms.txt', site).href}`;
  return `${head}\n\n${sections.join('\n\n')}\n`;
}

export const GET: APIRoute = async ({ site }) =>
  new Response(await llms('en', site!), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
