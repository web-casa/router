// MCPDev: the vendored MCP schemas still match SOURCES.md, and the diff the spec/diff page renders is sane.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { diffSchemas } from '../../sites/mcpdev-org/src/lib/spec-diff.ts';

const root = 'vendor/mcp-schema';
const sources = await readFile(path.join(root, 'SOURCES.md'), 'utf8');
// Table rows: | 2026-07-28 | `schema/...` | `commit` | `commit` | `sha256` |
const rows = [...sources.matchAll(/^\| (\d{4}-\d{2}-\d{2}) \|.*\| `([0-9a-f]{64})` \|$/gm)];
const problems: string[] = [];
if (rows.length < 2) problems.push('SOURCES.md lists fewer than two schema versions');

const schemas = new Map<string, Record<string, unknown>>();
for (const [, version, expected] of rows) {
  const file = path.join(root, version, 'schema.json');
  const text = await readFile(file, 'utf8');
  const actual = createHash('sha256').update(text).digest('hex');
  if (actual !== expected) problems.push(`${file}: sha256 ${actual} does not match SOURCES.md (${expected})`);
  schemas.set(version, JSON.parse(text));
}

const diff = diffSchemas('2025-11-25', schemas.get('2025-11-25')!, '2026-07-28', schemas.get('2026-07-28')!);
const { counts } = diff;
if (!counts.added || !counts.removed || !counts.changed) problems.push(`diff looks empty: ${JSON.stringify(counts)}`);
// Facts the pages state in prose; if the vendored schema says otherwise, the pages need a look.
for (const [method, kind] of [['server/discover', 'added'], ['subscriptions/listen', 'added'], ['initialize', 'removed'], ['ping', 'removed'], ['logging/setLevel', 'removed']]) {
  if (!diff.methods.some((m) => m.method === method && m.kind === kind)) problems.push(`expected method ${method} to be ${kind}`);
}

const notes = JSON.parse(await readFile('sites/mcpdev-org/src/data/spec-notes/2025-11-25..2026-07-28.json', 'utf8')) as {
  methods: Record<string, unknown>;
};
for (const method of Object.keys(notes.methods)) {
  if (!diff.methods.some((m) => m.method === method)) problems.push(`spec-notes: ${method} is not an added or removed method`);
}

if (problems.length) {
  for (const problem of problems) console.error(`✗ ${problem}`);
  process.exit(1);
}
console.log(
  `✓ spec diff: ${rows.length} schemas match SOURCES.md; ${counts.from} → ${counts.to} definitions, +${counts.added} −${counts.removed} ~${counts.changed} (${counts.textOnly} text only); ${diff.methods.length} method changes`,
);
