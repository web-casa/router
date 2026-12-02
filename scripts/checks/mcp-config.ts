// MCPDev config generator golden tests (MCP_DOCS_PLAN.md §3.6).
// Each tests/mcpdev-org/config/*.json holds { input, expected }; `--write` fills `expected`
// from the current generator for new cases. Review the diff before committing it.
import { readFile, writeFile } from 'node:fs/promises';
import { globSync } from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { CLIENTS, generate, NOTE_TEXT, type Input } from '../../sites/mcpdev-org/src/lib/config-gen.ts';

const dir = 'tests/mcpdev-org/config';
const write = process.argv.includes('--write');
const files = globSync('*.json', { cwd: dir }).sort();
const problems: string[] = [];
const covered = new Set<string>();

for (const file of files) {
  const full = path.join(dir, file);
  const test = JSON.parse(await readFile(full, 'utf8')) as { input: Input; expected?: unknown };
  const actual = generate(test.input);
  covered.add(test.input.client);
  if (actual.ok && actual.format === 'json') {
    try {
      JSON.parse(actual.snippet);
    } catch (error) {
      problems.push(`${file}: snippet is not valid JSON (${(error as Error).message})`);
    }
  }
  // A bearer value must be a variable reference or a placeholder, never a literal token.
  if (actual.ok && /Bearer (?!\$\{|<YOUR_)/.test(actual.snippet)) problems.push(`${file}: snippet carries a literal bearer token`);
  if (write && test.expected === undefined) {
    test.expected = actual;
    await writeFile(full, `${JSON.stringify(test, null, 2)}\n`);
    console.log(`· wrote expected for ${file}`);
    continue;
  }
  if (!isDeepStrictEqual(actual, test.expected)) {
    problems.push(`${file}: output changed\n  expected ${JSON.stringify(test.expected)}\n  actual   ${JSON.stringify(actual)}`);
  }
}

for (const id of Object.keys(CLIENTS)) if (!covered.has(id)) problems.push(`no golden test for client ${id}`);
for (const [id, text] of Object.entries(NOTE_TEXT)) if (!text.en || !text.zh) problems.push(`note ${id} lacks en or zh text`);
if (files.length < 12) problems.push(`expected at least 12 golden tests, found ${files.length}`);

if (problems.length) {
  for (const problem of problems) console.error(`✗ ${problem}`);
  process.exit(1);
}
console.log(`✓ config generator: ${files.length} golden test(s) across ${covered.size} client(s)`);
