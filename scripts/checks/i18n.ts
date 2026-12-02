import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getLocaleInfo } from '@fleet/docs-kit';
import { SITE_ID, collectMarkdown, distDir, docsDir, loadSite } from '../lib/i18n.ts';

const dist = path.resolve(distDir);

// Per-site expectations: a page every locale must build, and where the root redirect lives.
const PROFILES: Record<string, { sample: string; root: 'redirects' | 'worker' }> = {
  'router-homes': { sample: 'network/dns', root: 'redirects' },
  'mcpdev-org': { sample: 'learn', root: 'worker' },
  'windows-homes': { sample: 'windows/install/clean', root: 'worker' },
};
const profile = PROFILES[SITE_ID];
if (!profile) throw new Error(`no i18n check profile for ${SITE_ID}; add one to scripts/checks/i18n.ts`);
// Until the domain serves the site, every page must stay out of search indexes.
const INDEXABLE_STATUSES = ['verified', 'live', 'redirected-hosts'];
const errors: string[] = [];
const notes: string[] = [];

async function exists(file: string) {
  try { await access(file); return true; } catch { return false; }
}
async function mustExist(file: string, label: string) {
  if (await exists(file)) notes.push(`✓ ${label}`);
  else errors.push(`missing ${label}: ${file}`);
}
async function mustNotExist(file: string, label: string) {
  if (await exists(file)) errors.push(`unexpected ${label}: ${file}`);
  else notes.push(`✓ ${label} absent`);
}

const site = await loadSite();
const sourcePages = (await collectMarkdown(path.join(docsDir, site.defaultLocale)))
  .map((file) => file.replace(/\.mdx?$/, '').replace(/(^|\/)index$/, ''));
const sample = profile.sample;
const indexable = INDEXABLE_STATUSES.includes(site.deploy.domainStatus);

await mustNotExist(path.join(dist, 'index.html'), 'root index.html');
await mustExist(path.join(dist, profile.root === 'worker' ? '_worker.js' : '_redirects'), profile.root === 'worker' ? '_worker.js' : '_redirects');
// Every published locale must build every source page (ADR-019: no partial locales).
for (const locale of site.locales) {
  for (const slug of sourcePages) {
    const file = path.join(dist, locale, slug, 'index.html');
    if (await exists(file)) continue;
    errors.push(`missing /${locale}/${slug ? `${slug}/` : ''}: ${file}`);
  }
  notes.push(`✓ /${locale}/ builds ${sourcePages.length} page(s)`);
}
for (const locale of site.i18n.planned) {
  await mustNotExist(path.join(dist, locale, 'index.html'), `/${locale}/ (planned, not published)`);
}
await mustNotExist(path.join(dist, 'en/only-en/index.html'), '/en/only-en/ unpaired fixture');
await mustNotExist(path.join(dist, 'zh/only-en/index.html'), '/zh/only-en/ fallback');
await mustExist(path.join(dist, '404.html'), '404 page');
await mustExist(path.join(dist, 'pagefind'), 'Pagefind directory');

if (profile.root === 'worker' && (await exists(path.join(dist, '_worker.js')))) {
  // Exercise the built worker with stub requests instead of reading its source.
  const { default: worker } = await import(pathToFileURL(path.join(dist, '_worker.js')).href);
  const env = { ASSETS: { fetch: async () => new Response('asset', { headers: { 'content-type': 'text/html' } }) } };
  const call = (pathname: string, headers: Record<string, string> = {}) =>
    worker.fetch(new Request(`https://${site.domain}${pathname}`, { headers }), env) as Promise<Response>;
  const expectRedirect = async (pathname: string, headers: Record<string, string>, status: number, location: string) => {
    const res = await call(pathname, headers);
    const actual = res.headers.get('location');
    if (res.status !== status || actual !== `https://${site.domain}${location}`) {
      errors.push(`worker ${pathname} ${JSON.stringify(headers)}: expected ${status} ${location}, got ${res.status} ${actual}`);
    } else notes.push(`✓ worker ${pathname} → ${status} ${location}`);
  };
  await expectRedirect('/', { 'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8' }, 302, '/zh/');
  await expectRedirect('/', { 'accept-language': 'en-US,en;q=0.9' }, 302, '/en/');
  await expectRedirect('/', {}, 302, '/en/');
  await expectRedirect(`/zh-hans/${sample}/`, {}, 301, `/zh/${sample}/`);
  if (SITE_ID === 'windows-homes') {
    await expectRedirect('/en/windows/security/account/', {}, 301, '/en/windows/account/local-vs-msa/');
    await expectRedirect('/zh/windows/security/account', {}, 301, '/zh/windows/account/local-vs-msa/');
    if (indexable) {
      const expectHostRedirect = async (rawUrl: string, expectedLocation: string) => {
        const res = (await worker.fetch(new Request(rawUrl), env)) as Response;
        const actual = res.headers.get('location');
        if (res.status !== 301 || actual !== expectedLocation) {
          errors.push(`worker host redirect ${rawUrl}: expected 301 ${expectedLocation}, got ${res.status} ${actual}`);
        } else notes.push(`✓ worker ${rawUrl} → 301 ${expectedLocation}`);
      };
      await expectHostRedirect(`https://www.${site.domain}/en/`, `https://${site.domain}/en/`);
      await expectHostRedirect('https://winbook.pages.dev/', `https://${site.domain}/en/`);
      await expectHostRedirect('https://abc123.winbook.pages.dev/en/downloads/', `https://${site.domain}/en/downloads/`);
      const previewRes = (await worker.fetch(new Request('https://preview.winbook.pages.dev/en/'), env)) as Response;
      if (previewRes.status !== 200) {
        errors.push(`worker preview host should serve asset (200), got ${previewRes.status}`);
      } else notes.push('✓ worker preview.winbook.pages.dev serves without redirect');
    } else {
      const robotsTxt = await call('/robots.txt');
      const body = await robotsTxt.text();
      if (robotsTxt.status !== 200 || !body.includes('Disallow: /')) {
        errors.push(`worker /robots.txt must disallow all while domainStatus=${site.deploy.domainStatus}`);
      } else notes.push('✓ worker /robots.txt disallows crawling while unindexed');
    }
  }
  const asset = await call(`/en/${sample}/`);
  const robots = asset.headers.get('x-robots-tag');
  if (!indexable && robots !== 'noindex') errors.push(`worker must send X-Robots-Tag: noindex while domainStatus=${site.deploy.domainStatus}`);
  else if (indexable && robots) errors.push(`worker sends X-Robots-Tag: ${robots} although domainStatus=${site.deploy.domainStatus}`);
  else notes.push(`✓ worker X-Robots-Tag ${robots ?? 'absent'}`);
}

if (profile.root === 'redirects' && (await exists(path.join(dist, '_redirects')))) {
  const redirects = await readFile(path.join(dist, '_redirects'), 'utf8');
  if (!/^\/\s+\/en\/\s+301$/m.test(redirects)) errors.push('_redirects must contain: / /en/ 301');
  else notes.push('✓ root redirect rule');
  if (!/^\/zh-hans\/\*\s+\/zh\/:splat\s+301$/m.test(redirects)) errors.push('_redirects must contain: /zh-hans/* /zh/:splat 301');
  else notes.push('✓ /zh-hans/* redirect rule');
}

const sitemapFiles = (await readdir(dist)).filter((file) => file.startsWith('sitemap') && file.endsWith('.xml'));
const sitemap = (await Promise.all(sitemapFiles.map((file) => readFile(path.join(dist, file), 'utf8')))).join('\n');
if (!sitemapFiles.length) errors.push('no sitemap XML found');

const samplePages = await Promise.all(site.locales.map(async (locale) => ({
  locale,
  html: await readFile(path.join(dist, locale, sample, 'index.html'), 'utf8'),
})));
for (const { locale, html } of samplePages) {
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical !== `https://${site.domain}/${locale}/${sample}/`) errors.push(`bad ${locale} canonical: ${canonical}`);
  else notes.push(`✓ ${locale} canonical`);
  const noindex = /<meta name="robots" content="noindex/.test(html);
  if (!indexable && !noindex) errors.push(`${locale}: missing robots noindex while domainStatus=${site.deploy.domainStatus}`);
  if (indexable && noindex) errors.push(`${locale}: robots noindex although domainStatus=${site.deploy.domainStatus}`);

  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => ({ lang: m[1], href: m[2] }));
  for (const other of site.locales) {
    const { lang } = getLocaleInfo(other);
    if (!alternates.some((item) => item.lang === lang && item.href.endsWith(`/${other}/${sample}/`))) errors.push(`${locale}: missing hreflang ${lang} -> /${other}/${sample}/`);
  }
  for (const planned of site.i18n.planned) {
    if (html.includes(`/${planned}/`)) errors.push(`${locale}: page links to unpublished locale /${planned}/`);
  }
  if (sitemapFiles.length && !sitemap.includes(`/${locale}/${sample}/`)) errors.push(`sitemap missing ${locale} ${sample}`);
}
if (sitemapFiles.length) {
  if (sitemap.includes('/en/only-en/')) errors.push('sitemap contains unpaired /en/only-en/');
  if (sitemap.includes('/zh/only-en/')) errors.push('sitemap contains missing translation /zh/only-en/');
  for (const planned of site.i18n.planned) {
    if (sitemap.includes(`/${planned}/`)) errors.push(`sitemap contains unpublished locale /${planned}/`);
  }
  notes.push(`✓ sitemap (${sitemapFiles.join(', ')})`);
}

for (const note of notes) console.log(note);
if (errors.length) {
  for (const error of errors) console.error(`✗ ${error}`);
  process.exit(1);
}
console.log('✓ i18n checks passed');
