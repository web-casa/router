// MCPDev symptom lookup tests (MCP_DOCS_PLAN.md §3.5).
// Each tests/mcpdev-org/errors/<id>.json holds { cases: [{ input, top }] }: pasting `input`
// must rank entry `top` first in both languages. Reads the built errors-index, so run
// the site build first.
import { readFile } from 'node:fs/promises';
import { existsSync, globSync } from 'node:fs';
import path from 'node:path';
import { matchErrors, type ErrorIndexEntry } from '../../sites/mcpdev-org/src/lib/error-match.ts';

const dir = 'tests/mcpdev-org/errors';
const dist = 'sites/mcpdev-org/dist/errors-index';
const langs = ['en', 'zh'] as const;
const problems: string[] = [];

const indexes = {} as Record<(typeof langs)[number], ErrorIndexEntry[]>;
for (const lang of langs) {
  const file = path.join(dist, `${lang}.json`);
  if (!existsSync(file)) {
    console.error(`✗ ${file} is missing. Build the site first: pnpm --filter @fleet/site-mcpdev-org build`);
    process.exit(1);
  }
  indexes[lang] = JSON.parse(await readFile(file, 'utf8')) as ErrorIndexEntry[];
}

// Both languages must carry the same entries with the same match rules, or a pasted
// error would find a page in one language and not the other.
const enById = new Map(indexes.en.map((entry) => [entry.id, entry]));
for (const entry of indexes.zh) {
  const en = enById.get(entry.id);
  if (!en) problems.push(`zh entry ${entry.id} has no en entry`);
  else if (JSON.stringify([en.patterns, en.regex]) !== JSON.stringify([entry.patterns, entry.regex]))
    problems.push(`${entry.id}: match rules differ between en and zh`);
  if (en && en.causes.length !== entry.causes.length) problems.push(`${entry.id}: en has ${en.causes.length} causes, zh ${entry.causes.length}`);
}
for (const id of enById.keys()) if (!indexes.zh.some((entry) => entry.id === id)) problems.push(`en entry ${id} has no zh entry`);

const tested = new Set<string>();
let cases = 0;
for (const file of globSync('*.json', { cwd: dir }).sort()) {
  const test = JSON.parse(await readFile(path.join(dir, file), 'utf8')) as { cases: { input: string; top: string }[] };
  for (const { input, top } of test.cases) {
    cases++;
    tested.add(top);
    for (const lang of langs) {
      const [first, second] = matchErrors(input, indexes[lang]);
      if (first?.entry.id !== top) {
        const got = first ? `${first.entry.id} (${first.score})` : 'nothing';
        problems.push(`${file} [${lang}]: expected ${top}, got ${got}\n  input ${JSON.stringify(input.slice(0, 120))}`);
      } else if (second && second.score === first.score) {
        problems.push(`${file} [${lang}]: ${top} ties with ${second.entry.id} at ${first.score}`);
      }
    }
  }
}
for (const id of enById.keys()) if (!tested.has(id)) problems.push(`${id}: no test case ranks it first`);

if (problems.length) {
  for (const problem of problems) console.error(`✗ ${problem}`);
  process.exit(1);
}
console.log(`✓ error lookup: ${cases} cases × ${langs.length} languages, ${enById.size} entries all covered`);
