// Connect to every example server three ways and record what actually happens:
//   legacy  — the TS client's default (plain 2025 `initialize` handshake)
//   auto    — probe with `server/discover`, fall back to `initialize`
//   pinned  — require protocol revision 2026-07-28, no fallback
// Each connection lists tools and makes one tool call (`add(2, 3)` unless the entry
// names another call). The report feeds
// sites/mcpdev-org/src/data/stacks.json; a server that misses its expectation fails the run.
import { type ChildProcess, execSync, spawn } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const MODERN = '2026-07-28';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

interface ServerEntry {
  id: string;
  stack: string;
  command: string;
  args: string[];
  /** Working directory relative to examples/mcp/. */
  cwd: string;
  /** Era the pinned connection must reach; `legacy` means pinning is expected to fail. */
  expect: 'modern' | 'legacy';
  /**
   * Streamable HTTP endpoint. When set, `command` is started once in the background as the
   * server process and every connection goes to this URL instead of over stdio.
   */
  url?: string;
  /** Shell command run once in `cwd` before connecting, such as a compile step. */
  build?: string;
  /** Tool call to make instead of `add(2, 3)`; `expect` is matched against structuredContent. */
  call?: { name: string; arguments: Record<string, unknown>; expect: Record<string, unknown> };
}

const DEFAULT_CALL = { name: 'add', arguments: { a: 2, b: 3 }, expect: { sum: 5 } };

/** Every expected key must be present with an equal JSON value. */
function matches(actual: unknown, expected: Record<string, unknown>): boolean {
  if (!actual || typeof actual !== 'object') return false;
  return Object.entries(expected).every(
    ([key, value]) => JSON.stringify((actual as Record<string, unknown>)[key]) === JSON.stringify(value),
  );
}

type Mode = 'legacy' | 'auto' | 'pinned';

interface Attempt {
  mode: Mode;
  ok: boolean;
  protocolVersion?: string;
  modern?: boolean;
  server?: string;
  tools?: string[];
  result?: unknown;
  error?: string;
}

async function attempt(entry: ServerEntry, mode: Mode): Promise<Attempt> {
  const client = new Client(
    { name: 'mcpdev-harness', version: '1.0.0' },
    mode === 'legacy' ? {} : { versionNegotiation: { mode: mode === 'auto' ? 'auto' : { pin: MODERN } } },
  );
  const transport = entry.url
    ? new StreamableHTTPClientTransport(new URL(entry.url))
    : new StdioClientTransport({
        command: entry.command,
        args: entry.args,
        cwd: path.join(root, entry.cwd),
        stderr: 'ignore',
      });
  try {
    await client.connect(transport, { timeout: 30_000 });
    const info = client.getServerVersion();
    const { tools } = await client.listTools();
    const call = entry.call ?? DEFAULT_CALL;
    const result = await client.callTool({ name: call.name, arguments: call.arguments });
    return {
      mode,
      ok: true,
      protocolVersion: client.getNegotiatedProtocolVersion(),
      modern: client.getDiscoverResult() !== undefined,
      server: info ? `${info.name} ${info.version}` : undefined,
      tools: tools.map((tool) => tool.name),
      result: result.structuredContent,
    };
  } catch (error) {
    return { mode, ok: false, error: error instanceof Error ? error.message : String(error) };
  } finally {
    await client.close().catch(() => {});
  }
}

const only = process.argv.slice(2);
// MCP_SERVERS points at another list (same format, `cwd` still relative to examples/mcp/) for trying new entries.
const serversPath = process.env.MCP_SERVERS ? path.resolve(process.env.MCP_SERVERS) : path.join(root, 'servers.json');
const servers = (JSON.parse(await readFile(serversPath, 'utf8')) as ServerEntry[])
  .filter((entry) => !only.length || only.includes(entry.id));

const failures: string[] = [];
for (const entry of servers.filter((e) => e.build)) {
  console.log(`· ${entry.id}: ${entry.build}`);
  execSync(entry.build!, { cwd: path.join(root, entry.cwd), stdio: ['ignore', 'ignore', 'inherit'] });
}
/** Start an HTTP example and wait until its port accepts requests. */
async function startHttp(entry: ServerEntry): Promise<ChildProcess> {
  const child = spawn(entry.command, entry.args, { cwd: path.join(root, entry.cwd), stdio: 'ignore' });
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error(`${entry.id}: server exited with ${child.exitCode}`);
    try {
      await fetch(entry.url!, { method: 'GET' });
      return child;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  child.kill();
  throw new Error(`${entry.id}: ${entry.url} did not answer within 20s`);
}

const results = [];
for (const entry of servers) {
  const attempts: Attempt[] = [];
  const child = entry.url ? await startHttp(entry) : undefined;
  try {
    for (const mode of ['legacy', 'auto', 'pinned'] as const) attempts.push(await attempt(entry, mode));
  } finally {
    child?.kill();
  }
  results.push({ id: entry.id, stack: entry.stack, expect: entry.expect, attempts });

  for (const a of attempts) {
    const line = a.ok
      ? `${a.protocolVersion} ${a.modern ? 'modern' : 'legacy'} tools=[${a.tools?.join(',')}] result=${JSON.stringify(a.result)}`
      : `failed: ${a.error}`;
    console.log(`${entry.id.padEnd(8)} ${a.mode.padEnd(7)} ${line}`);
  }

  const [legacy, auto, pinned] = attempts;
  const expected = (entry.call ?? DEFAULT_CALL).expect;
  for (const a of [legacy, auto]) {
    if (!a.ok) failures.push(`${entry.id}/${a.mode}: ${a.error}`);
    else if (!matches(a.result, expected)) failures.push(`${entry.id}/${a.mode}: returned ${JSON.stringify(a.result)}`);
  }
  if (entry.expect === 'modern' && !(pinned.ok && pinned.protocolVersion === MODERN && matches(pinned.result, expected))) {
    failures.push(`${entry.id}/pinned: expected ${MODERN}, got ${pinned.ok ? pinned.protocolVersion : pinned.error}`);
  }
  if (entry.expect === 'legacy' && pinned.ok) {
    failures.push(`${entry.id}/pinned: expected the ${MODERN} pin to fail, but it connected at ${pinned.protocolVersion}`);
  }
}

const report = {
  ranAt: new Date().toISOString(),
  arch: os.arch() === 'arm64' ? 'arm64' : os.arch() === 'x64' ? 'x86_64' : os.arch(),
  platform: `${os.platform()} ${os.release()}`,
  node: process.version,
  client: '@modelcontextprotocol/client@2.4.0',
  results,
};
const reportPath = process.env.MCP_SERVERS ? serversPath.replace(/\.json$/, '.report.json') : path.join(root, 'report.json');
await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);

if (failures.length) {
  for (const failure of failures) console.error(`✗ ${failure}`);
  process.exit(1);
}
console.log(`✓ ${servers.length} server(s) met their expectations`);
