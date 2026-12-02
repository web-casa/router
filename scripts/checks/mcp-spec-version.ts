// MCPDev spec versioning (MCP_DOCS_PLAN.md §3.9): data/spec.json names the current revision;
// the worker's /{lang}/spec/latest/ redirect and its static fallback must agree with it, and the
// current revision needs a guide page in every locale. Pages written for an older revision are
// listed as the upgrade queue; they do not fail the check, since some (a stack that only speaks
// an older protocol) are correct as they are.
import { globSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const site = 'sites/mcpdev-org';
const locales = ['en', 'zh'];
const spec = JSON.parse(await readFile(path.join(site, 'src/data/spec.json'), 'utf8')) as {
  current: string;
  revisions: Array<{ version: string; status: 'current' | 'previous' }>;
};
const problems: string[] = [];

const versions = spec.revisions.map((item) => item.version);
const currents = spec.revisions.filter((item) => item.status === 'current').map((item) => item.version);
if (currents.length !== 1 || currents[0] !== spec.current) {
  problems.push(`spec.json: exactly one revision must be "current" and equal to current (${spec.current}); got [${currents}]`);
}
if (new Set(versions).size !== versions.length) problems.push('spec.json: duplicate revisions');
if (versions.some((version) => version > spec.current)) problems.push('spec.json: a listed revision is newer than current');

for (const locale of locales) {
  const guide = path.join(site, `src/content/docs/${locale}/spec/${spec.current}.mdx`);
  if (!globSync(guide).length) problems.push(`missing guide for the current revision: ${guide}`);

  const fallback = await readFile(path.join(site, `public/${locale}/spec/latest/index.html`), 'utf8');
  const targets = [...fallback.matchAll(/\/spec\/(\d{4}-\d{2}-\d{2})\//g)].map((m) => m[1]);
  if (!targets.length || targets.some((target) => target !== spec.current)) {
    problems.push(`public/${locale}/spec/latest/index.html points at [${[...new Set(targets)]}], expected ${spec.current}`);
  }
}

const workerSource = await readFile(path.join(site, 'public/_worker.js'), 'utf8');
const workerSpec = workerSource.match(/const CURRENT_SPEC = '([^']+)'/)?.[1];
if (workerSpec !== spec.current) problems.push(`_worker.js CURRENT_SPEC is ${workerSpec}, expected ${spec.current}`);

// Exercise the built worker, like scripts/checks/i18n.ts does for the language redirect.
const { default: worker } = await import(pathToFileURL(path.resolve(site, 'dist/_worker.js')).href);
const env = { ASSETS: { fetch: async () => new Response('asset') } };
for (const locale of locales) {
  for (const suffix of ['', '/']) {
    const response: Response = await worker.fetch(new Request(`https://mcpdev.org/${locale}/spec/latest${suffix}`), env);
    const expected = `https://mcpdev.org/${locale}/spec/${spec.current}/`;
    if (response.status !== 302 || response.headers.get('location') !== expected) {
      problems.push(`worker /${locale}/spec/latest${suffix} → ${response.status} ${response.headers.get('location')}, expected 302 ${expected}`);
    }
  }
}

// Upgrade queue: English sources whose newest specVersion is older than current.
const queue: string[] = [];
for (const file of globSync('**/*.mdx', { cwd: path.join(site, 'src/content/docs/en') }).sort()) {
  const text = await readFile(path.join(site, 'src/content/docs/en', file), 'utf8');
  const field = text.match(/^specVersion: (.+)$/m)?.[1];
  if (!field) continue;
  const newest = [...field.matchAll(/\d{4}-\d{2}-\d{2}/g)].map((m) => m[0]).sort().at(-1);
  if (newest && newest < spec.current) queue.push(`${file} (${newest})`);
}

if (problems.length) {
  for (const problem of problems) console.error(`✗ ${problem}`);
  process.exit(1);
}
console.log(`✓ spec version: current ${spec.current}, /spec/latest/ redirect and fallback agree, guides present`);
console.log(`  upgrade queue (written for an older revision): ${queue.length ? queue.join(', ') : 'none'}`);
