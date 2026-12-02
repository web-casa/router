// MCPDev: zh pages must use the agreed terms (MCP_DOCS_PLAN.md §3.4).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { globSync } from 'node:fs';

interface Term { en: string; zh: string; avoid?: string[] }
const glossary = JSON.parse(await readFile('docs/i18n/glossary/mcp-zh.json', 'utf8')) as { terms: Term[] };
const root = 'sites/mcpdev-org/src/content/docs/zh';
const problems: string[] = [];
for (const file of globSync('**/*.mdx', { cwd: root })) {
  // Code blocks quote real output and identifiers; only prose is checked.
  const text = (await readFile(path.join(root, file), 'utf8')).replace(/```[\s\S]*?```/g, '');
  for (const term of glossary.terms) {
    for (const bad of term.avoid ?? []) {
      if (text.includes(bad)) problems.push(`zh/${file}: uses "${bad}"; the glossary term for ${term.en} is "${term.zh}"`);
    }
  }
}
if (problems.length) {
  for (const problem of problems) console.error(`✗ ${problem}`);
  process.exit(1);
}
console.log(`✓ glossary: ${glossary.terms.length} terms, zh pages clean`);
