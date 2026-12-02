import { execFileSync } from 'node:child_process';

type Entry = { type: 'link' | 'group'; label: string; href?: string; isCurrent?: boolean; entries?: Entry[] };

/** Labels of the sidebar groups that hold the current page, outermost first. */
export function trail(sidebar: Entry[]): Entry[] {
  const walk = (entries: Entry[], path: Entry[]): Entry[] | null => {
    for (const e of entries) {
      if (e.type === 'link' && e.isCurrent) return path;
      if (e.type === 'group') {
        const found = walk(e.entries ?? [], [...path, e]);
        if (found) return found;
      }
    }
    return null;
  };
  return walk(sidebar, []) ?? [];
}

/** First link inside a group, used as the breadcrumb target. */
export const firstHref = (e: Entry): string | undefined =>
  e.type === 'link' ? e.href : (e.entries ?? []).map(firstHref).find(Boolean);

/** Reading time in minutes from the raw MDX body. Chinese is counted by characters. */
export function readMinutes(body: string, locale: string): number {
  const text = body
    .replace(/^---[\s\S]*?---/, '')
    .replace(/^(import|export) .*$/gm, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`|\-[\]()!]/g, ' ');
  if (locale === 'zh') {
    const han = (text.match(/[㐀-鿿]/g) ?? []).length;
    const latin = (text.replace(/[㐀-鿿]/g, ' ').match(/\S+/g) ?? []).length;
    return Math.max(1, Math.round(han / 400 + latin / 230));
  }
  return Math.max(1, Math.round((text.match(/\S+/g) ?? []).length / 230));
}

export type Revision = { hash: string; date: string; subject: string };

let index: Map<string, Revision[]> | null = null;

/** Every commit touching the docs, read from git once per build and grouped by file. */
function load(): Map<string, Revision[]> {
  const map = new Map<string, Revision[]>();
  try {
    const out = execFileSync(
      'git',
      ['log', '--date=short', '--format=%x1e%h%x09%ad%x09%s', '--name-only', '--', 'src/content/docs'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 },
    );
    const prefix = execFileSync('git', ['rev-parse', '--show-prefix'], { encoding: 'utf8' }).trim();
    for (const chunk of out.split('\x1e').filter(Boolean)) {
      const [head, ...files] = chunk.trim().split('\n');
      const [hash, date, ...rest] = head.split('\t');
      const rev = { hash, date, subject: rest.join('\t') };
      for (const f of files) {
        if (!f) continue;
        const key = f.startsWith(prefix) ? f.slice(prefix.length) : f;
        const list = map.get(key) ?? [];
        list.push(rev);
        map.set(key, list);
      }
    }
  } catch {
    /* not a git checkout: no history */
  }
  return map;
}

/** Recent commits that touched a source file (path relative to the site). */
export function history(filePath: string | undefined, limit = 8): Revision[] {
  if (!filePath) return [];
  index ??= load();
  return (index.get(filePath) ?? []).slice(0, limit);
}

export const REPO = 'https://github.com/web-casa/router';

/** Path of a content file (relative to the site) inside the repo, for GitHub links. */
export const repoPath = (filePath: string) => `sites/windows-homes/${filePath}`;

export type PageKind = 'home' | 'hub' | 'tool' | 'article';

const HUB_SLUGS = new Set(['windows', 'server', 'hardware', 'downloads', 'lab']);
const TOOL_SLUGS = new Set(['docs', 'settings', 'downloads/get']);

/** Single source of truth classifying every route for counts, JSON-LD and Markdown alternates. */
export function pageKind(id: string | undefined): PageKind {
  const slug = (id ?? '').replace(/^(en|zh)(?:\/|$)/, '').replace(/(^|\/)index$/, '');
  if (!slug) return 'home';
  if (TOOL_SLUGS.has(slug)) return 'tool';
  if (HUB_SLUGS.has(slug)) return 'hub';
  return 'article';
}
