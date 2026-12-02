// WinBook doc frontmatter `sources` integrity check.
// Static rules always run; `--links` also probes external source URLs over HTTP.
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const DOCS_EN = path.resolve('sites/windows-homes/src/content/docs/en');
const DOCS_ZH = path.resolve('sites/windows-homes/src/content/docs/zh');

// Sequential / synthetic hex patterns typical of hallucinated GUIDs.
const FAKE_UUID_RE = /(?:1b3a2c3d|4e5f-6a7b|6a7b-8c9d|8c9d-0e1f|0e1f2a3b|a1b2c3d4|1a2b3c4d|00000000-0000|11111111-1111|deadbeef)/i;
// Real Microsoft Support article URLs end with a GUID or point to a hub root;
// deep multi-segment paths like /en-us/windows/security/encryption/<slug> without a GUID are invalid.
const GUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

async function collectFiles(root: string, dir = root): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await collectFiles(root, full)));
    else if (/\.(md|mdx)$/.test(entry.name)) out.push(path.relative(root, full).split(path.sep).join('/'));
  }
  return out.sort();
}

function extractSources(text: string): string[] {
  const fm = text.match(/^---\n([\s\S]*?)\n---/)?.[1];
  if (!fm) return [];
  const block = fm.match(/^sources:\n((?:[ \t]+.*\n?)*)/m)?.[1];
  if (!block) return [];
  return [...block.matchAll(/^\s+url:\s*['"]?(https?:\/\/\S+?)['"]?\s*$/gm)].map((m) => m[1]);
}

function checkUrlStatic(rel: string, url: string, problems: string[]) {
  if (FAKE_UUID_RE.test(url)) {
    problems.push(`${rel}: suspicious/synthetic UUID in source URL: ${url}`);
    return;
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    problems.push(`${rel}: invalid source URL: ${url}`);
    return;
  }
  if (parsed.hostname === 'support.microsoft.com') {
    const segs = parsed.pathname.split('/').filter(Boolean);
    // Pattern: /<locale>/<product>/<article-slug-with-guid> -> 3 segments (or 2 without locale)
    // Multi-level nested paths (>3 segments) or article paths lacking a GUID are almost always guessed/404.
    const hasLocale = /^[a-z]{2}-[a-z]{2}$/i.test(segs[0] ?? '');
    const rest = hasLocale ? segs.slice(1) : segs;
    if (rest.length >= 2 && !GUID_RE.test(parsed.pathname)) {
      problems.push(`${rel}: support.microsoft.com article URL missing GUID (likely invalid): ${url}`);
    }
  }
}

const files = await collectFiles(DOCS_EN);
const problems: string[] = [];
const allUrls = new Set<string>();

for (const rel of files) {
  const enSources = extractSources(await readFile(path.join(DOCS_EN, rel), 'utf8'));
  const zhSources = extractSources(await readFile(path.join(DOCS_ZH, rel), 'utf8'));

  if (enSources.length !== zhSources.length) {
    problems.push(`${rel}: EN/ZH sources count mismatch (en=${enSources.length}, zh=${zhSources.length})`);
  }
  for (const url of enSources) {
    checkUrlStatic(`en/${rel}`, url, problems);
    allUrls.add(url);
  }
  for (const url of zhSources) {
    checkUrlStatic(`zh/${rel}`, url, problems);
    allUrls.add(url);
  }
}

if (process.argv.includes('--links')) {
  const list = [...allUrls];
  const CONCURRENCY = 12;
  let idx = 0;
  async function worker() {
    while (idx < list.length) {
      const url = list[idx++];
      try {
        const res = await fetch(url, {
          method: 'HEAD',
          redirect: 'follow',
          headers: { 'user-agent': 'Mozilla/5.0 WinBook source check' },
          signal: AbortSignal.timeout(15_000),
        });
        await res.body?.cancel();
        let status = res.status;
        if (status === 405 || status === 403) {
          const getRes = await fetch(url, {
            redirect: 'follow',
            headers: { 'user-agent': 'Mozilla/5.0 WinBook source check' },
            signal: AbortSignal.timeout(15_000),
          });
          await getRes.body?.cancel();
          status = getRes.status;
        }
        if (status === 403 && new URL(url).hostname.endsWith('microsoft.com')) {
          console.warn(`? ${url}: 403 (script-blocked, verify manually)`);
        } else if (status >= 400) {
          problems.push(`HTTP ${status}: ${url}`);
        }
      } catch (err) {
        problems.push(`FETCH_ERR (${(err as Error).message}): ${url}`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
}

if (problems.length) {
  for (const p of problems) console.error(`✗ ${p}`);
  process.exit(1);
}
console.log(`✓ sources valid across ${files.length} paired pages (${allUrls.size} unique URLs)`);
