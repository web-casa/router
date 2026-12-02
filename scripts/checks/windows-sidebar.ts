// WinBook sidebar <-> content bidirectional integrity check.
// Ensures no duplicate slugs, no orphan docs, no missing files, and every slug sits under its matching area.
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import type { SidebarItem } from '@fleet/docs-kit';
import meta from '../../sites/windows-homes/site.meta.ts';

const DOCS_EN = path.resolve('sites/windows-homes/src/content/docs/en');
const DOCS_ZH = path.resolve('sites/windows-homes/src/content/docs/zh');
// Non-article pages intentionally kept outside the sidebar tree.
const SIDEBAR_EXEMPT = new Set(['', 'docs', 'settings']);
const AREA_PREFIX: Record<string, string> = {
  Downloads: 'downloads',
  Windows: 'windows',
  'Windows Server': 'server',
  Hardware: 'hardware',
  Lab: 'lab',
};

async function collectSlugs(root: string, dir = root): Promise<Set<string>> {
  const out = new Set<string>();
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      for (const s of await collectSlugs(root, full)) out.add(s);
    } else if (/\.(md|mdx)$/.test(entry.name)) {
      const rel = path.relative(root, full).split(path.sep).join('/');
      const slug = rel.replace(/\.(md|mdx)$/, '').replace(/(^|\/)index$/, '');
      out.add(slug);
    }
  }
  return out;
}

const problems: string[] = [];
const seen = new Map<string, string>();

function walk(items: SidebarItem[], topGroup: string) {
  for (const item of items) {
    if (item.slug !== undefined) {
      const prev = seen.get(item.slug);
      if (prev) problems.push(`duplicate sidebar slug "${item.slug}" (in "${prev}" and "${topGroup}")`);
      else seen.set(item.slug, topGroup);

      const expectedPrefix = AREA_PREFIX[topGroup];
      const actualPrefix = item.slug.split('/')[0];
      if (expectedPrefix && actualPrefix !== expectedPrefix) {
        problems.push(`misplaced sidebar slug "${item.slug}" under top-level group "${topGroup}" (expected prefix "${expectedPrefix}")`);
      }
    }
    if (item.items) walk(item.items, topGroup);
  }
}

for (const group of meta.sidebar) {
  const topLabel = group.label ?? '(unnamed)';
  if (group.items) walk(group.items, topLabel);
}

const enSlugs = await collectSlugs(DOCS_EN);
const zhSlugs = await collectSlugs(DOCS_ZH);

for (const slug of seen.keys()) {
  if (!enSlugs.has(slug)) problems.push(`sidebar slug "${slug}" missing from en docs`);
  if (!zhSlugs.has(slug)) problems.push(`sidebar slug "${slug}" missing from zh docs`);
}
for (const slug of enSlugs) {
  if (!SIDEBAR_EXEMPT.has(slug) && !seen.has(slug)) {
    problems.push(`orphan page "${slug}" is not listed in site.meta.ts sidebar`);
  }
}

if (problems.length) {
  for (const p of problems) console.error(`✗ ${p}`);
  process.exit(1);
}
console.log(`✓ sidebar valid: ${seen.size} unique pages matched across en/zh and product areas`);
