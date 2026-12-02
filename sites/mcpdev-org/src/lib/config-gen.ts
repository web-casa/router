// Client configuration generator (MCP_DOCS_PLAN.md §3.6). Pure functions only: the
// browser component and the golden tests (scripts/checks/mcp-config.ts) both call
// generate(), so what the page shows is exactly what the tests pin down.
// Secrets never appear in the output: values come from an environment variable
// the client expands, or from a <YOUR_…> placeholder.
import claudeCode from '../data/clients/claude-code.json';
import codex from '../data/clients/codex.json';
import cursor from '../data/clients/cursor.json';
import cherryStudio from '../data/clients/cherry-studio.json';

export type ClientId = 'claude-code' | 'codex' | 'cursor' | 'cherry-studio';
export type Os = 'macos' | 'linux' | 'windows';
export type Transport = 'stdio' | 'http';
export type Runtime = 'npx' | 'uvx' | 'node' | 'python' | 'java' | 'binary';
export type Lang = 'en' | 'zh';

export interface ClientData {
  id: ClientId;
  name: string;
  format: 'json' | 'toml';
  configFile: Record<Os, string | null>;
  configFileNote: string;
  rootKey: string;
  transports: Transport[];
  secrets: 'env-expansion' | 'env-vars-forward' | 'env-interpolation' | 'placeholder';
  windowsNpx: 'cmd-c' | 'direct';
  cli: boolean;
  verified: { version: string; date: string; os: string; arch: string } | null;
  page: string;
  sources: string[];
}

export const CLIENTS: Record<ClientId, ClientData> = {
  'claude-code': claudeCode as ClientData,
  codex: codex as ClientData,
  cursor: cursor as ClientData,
  'cherry-studio': cherryStudio as ClientData,
};

export interface Input {
  client: ClientId;
  os: Os;
  transport: Transport;
  /** stdio only. */
  runtime: Runtime;
  /** Server name as the client will show it. */
  name: string;
  /** npm/PyPI package, script or jar path, binary path, or (http) the endpoint URL. */
  target: string;
  /** Extra command-line arguments for the server (stdio). */
  args?: string[];
  /** Names of environment variables the server needs (stdio). Values are never asked for. */
  envVars?: string[];
  /** http: name of the environment variable that holds a bearer token; empty means no auth header. */
  tokenVar?: string;
}

export interface Output {
  ok: true;
  format: 'json' | 'toml';
  /** Where the snippet goes, or null when the client takes it through a dialog. */
  file: string | null;
  snippet: string;
  /** Equivalent CLI command, for clients that have one. */
  command: string | null;
  notes: NoteId[];
}

export interface Failure {
  ok: false;
  errors: ErrorId[];
}

export type ErrorId = 'name' | 'target' | 'url' | 'env-name' | 'token-name' | 'transport';
export type NoteId =
  | 'claude-project-approval'
  | 'claude-env-expansion'
  | 'claude-env-order'
  | 'codex-env-vars'
  | 'codex-bearer'
  | 'codex-startup-timeout'
  | 'cursor-scope'
  | 'cursor-env'
  | 'cherry-dialog'
  | 'cherry-placeholder'
  | 'cherry-type'
  | 'cherry-runtime'
  | 'windows-npx-cmd'
  | 'windows-json-backslash'
  | 'windows-toml-literal'
  | 'windows-shell'
  | 'absolute-path'
  | 'python-venv'
  | 'http-local-only'
  | 'not-tested';

const NAME_RE = /^[A-Za-z0-9_-]{1,64}$/;
const ENV_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

function commandLine(input: Input, data: ClientData): string[] {
  const extra = input.args ?? [];
  const target = input.target.trim();
  let argv: string[];
  switch (input.runtime) {
    case 'npx':
      argv = ['npx', '-y', target, ...extra];
      break;
    case 'uvx':
      argv = ['uvx', target, ...extra];
      break;
    case 'node':
      argv = ['node', target, ...extra];
      break;
    case 'python':
      argv = [input.os === 'windows' ? 'python' : 'python3', target, ...extra];
      break;
    case 'java':
      argv = ['java', '-jar', target, ...extra];
      break;
    case 'binary':
      argv = [target, ...extra];
      break;
  }
  // npx is npx.cmd on Windows; cmd.exe is a real executable every client can start.
  if (input.os === 'windows' && input.runtime === 'npx' && data.windowsNpx === 'cmd-c') argv = ['cmd', '/c', ...argv];
  return argv;
}

/** Quote one shell word for bash/zsh and PowerShell alike (single quotes are literal in both). */
function shellWord(word: string, os: Os): string {
  if (/^[A-Za-z0-9_\-./:=@%+,]+$/.test(word)) return word;
  return os === 'windows' ? `'${word.replace(/'/g, "''")}'` : `'${word.replace(/'/g, `'\\''`)}'`;
}

/** TOML string: a literal string ('…') keeps Windows backslashes as they are. */
function tomlString(value: string): string {
  if (value.includes('\\') && !value.includes("'") && !/[\n\r]/.test(value)) return `'${value}'`;
  return JSON.stringify(value);
}

function tomlArray(values: string[]): string {
  return `[${values.map(tomlString).join(', ')}]`;
}

function json(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

function validate(input: Input, data: ClientData): ErrorId[] {
  const errors: ErrorId[] = [];
  if (!NAME_RE.test(input.name)) errors.push('name');
  if (!data.transports.includes(input.transport)) errors.push('transport');
  const target = input.target.trim();
  if (!target) errors.push('target');
  if (input.transport === 'http' && target) {
    let url: URL | undefined;
    try {
      url = new URL(target);
    } catch {}
    if (!url || !/^https?:$/.test(url.protocol)) errors.push('url');
  }
  if ((input.envVars ?? []).some((name) => !ENV_RE.test(name))) errors.push('env-name');
  if (input.transport === 'http' && input.tokenVar && !ENV_RE.test(input.tokenVar)) errors.push('token-name');
  return errors;
}

export function generate(input: Input): Output | Failure {
  const data = CLIENTS[input.client];
  const errors = validate(input, data);
  if (errors.length) return { ok: false, errors };

  const notes: NoteId[] = [];
  const envVars = input.envVars ?? [];
  const token = input.transport === 'http' ? input.tokenVar?.trim() || '' : '';
  const url = input.target.trim();
  const argv = input.transport === 'stdio' ? commandLine(input, data) : [];
  const [command, ...args] = argv;
  const file = data.configFile[input.os];
  let snippet = '';
  let cli: string | null = null;

  switch (input.client) {
    case 'claude-code': {
      const entry: Record<string, unknown> =
        input.transport === 'stdio'
          ? { type: 'stdio', command, args, env: Object.fromEntries(envVars.map((name) => [name, `\${${name}}`])) }
          : { type: 'http', url, ...(token ? { headers: { Authorization: `Bearer \${${token}}` } } : {}) };
      snippet = json({ [data.rootKey]: { [input.name]: entry } });
      const words =
        input.transport === 'stdio'
          ? [
              'claude', 'mcp', 'add',
              // -e must not sit right before the name, or the CLI reads the name as another KEY=value.
              ...envVars.flatMap((name) => ['-e', `${name}=\${${name}}`]),
              '--scope', 'project', input.name, '--', ...argv,
            ]
          : [
              'claude', 'mcp', 'add', '--scope', 'project', '--transport', 'http', input.name, url,
              ...(token ? ['--header', `Authorization: Bearer \${${token}}`] : []),
            ];
      cli = words.map((word) => shellWord(word, input.os)).join(' ');
      notes.push('claude-project-approval');
      if (envVars.length || token) notes.push('claude-env-expansion');
      break;
    }
    case 'codex': {
      const lines = [`[${data.rootKey}.${input.name}]`];
      if (input.transport === 'stdio') {
        lines.push(`command = ${tomlString(command)}`, `args = ${tomlArray(args)}`);
        if (envVars.length) lines.push(`env_vars = ${tomlArray(envVars)}`);
        if (input.runtime === 'java') lines.push('startup_timeout_sec = 30');
      } else {
        lines.push(`url = ${tomlString(url)}`);
        if (token) lines.push(`bearer_token_env_var = ${tomlString(token)}`);
      }
      snippet = lines.join('\n');
      // `codex mcp add --env` stores values in the file, so the CLI form is only offered without env vars.
      if (input.transport === 'stdio' && !envVars.length) {
        cli = ['codex', 'mcp', 'add', input.name, '--', ...argv].map((word) => shellWord(word, input.os)).join(' ');
      } else if (input.transport === 'http') {
        cli = ['codex', 'mcp', 'add', input.name, '--url', url, ...(token ? ['--bearer-token-env-var', token] : [])]
          .map((word) => shellWord(word, input.os))
          .join(' ');
      }
      if (envVars.length) notes.push('codex-env-vars');
      if (token) notes.push('codex-bearer');
      if (input.runtime === 'java' && input.transport === 'stdio') notes.push('codex-startup-timeout');
      if (input.os === 'windows' && /\\/.test(snippet)) notes.push('windows-toml-literal');
      break;
    }
    case 'cursor': {
      const entry: Record<string, unknown> =
        input.transport === 'stdio'
          ? {
              command,
              args,
              ...(envVars.length ? { env: Object.fromEntries(envVars.map((name) => [name, `\${env:${name}}`])) } : {}),
            }
          : { url, ...(token ? { headers: { Authorization: `Bearer \${env:${token}}` } } : {}) };
      snippet = json({ [data.rootKey]: { [input.name]: entry } });
      notes.push('cursor-scope');
      if (envVars.length || token) notes.push('cursor-env');
      break;
    }
    case 'cherry-studio': {
      const entry: Record<string, unknown> =
        input.transport === 'stdio'
          ? {
              type: 'stdio',
              command,
              args,
              ...(envVars.length ? { env: Object.fromEntries(envVars.map((name) => [name, `<YOUR_${name}>`])) } : {}),
            }
          : { type: 'streamableHttp', url, ...(token ? { headers: { Authorization: `Bearer <YOUR_${token}>` } } : {}) };
      snippet = json({ [data.rootKey]: { [input.name]: entry } });
      notes.push('cherry-dialog');
      if (envVars.length || token) notes.push('cherry-placeholder');
      if (input.transport === 'http') notes.push('cherry-type');
      if (input.transport === 'stdio' && (input.runtime === 'npx' || input.runtime === 'uvx')) notes.push('cherry-runtime');
      break;
    }
  }

  if (input.client === 'claude-code' && input.transport === 'stdio' && envVars.length) notes.push('claude-env-order');
  if (input.transport === 'stdio' && ['node', 'python', 'java', 'binary'].includes(input.runtime)) notes.push('absolute-path');
  if (input.transport === 'stdio' && input.runtime === 'python') notes.push('python-venv');
  if (input.os === 'windows' && input.transport === 'stdio' && input.runtime === 'npx' && data.windowsNpx === 'cmd-c') {
    notes.push('windows-npx-cmd');
  }
  if (input.os === 'windows' && data.format === 'json' && input.target.includes('\\')) notes.push('windows-json-backslash');
  if (input.os === 'windows' && cli) notes.push('windows-shell');
  if (input.transport === 'http' && /^http:\/\/(?!127\.0\.0\.1|localhost|\[::1\])/.test(url)) notes.push('http-local-only');
  if (!data.verified) notes.push('not-tested');

  return { ok: true, format: data.format, file, snippet, command: cli, notes };
}

type Text = Record<Lang, string>;

export const NOTE_TEXT: Record<NoteId, Text> = {
  'claude-project-approval': {
    en: 'Project servers in .mcp.json start only after you approve them: run `claude` in the project and accept the prompt. Until then `claude mcp list` shows “Pending approval”.',
    zh: '.mcp.json 里的项目级 Server 要先批准才会启动：在项目目录运行 `claude` 并同意提示。批准前，`claude mcp list` 显示 “Pending approval”。',
  },
  'claude-env-expansion': {
    en: 'Claude Code replaces `${NAME}` with the variable from its own environment. Set the variable before starting Claude Code. If it is unset, the server receives the literal text `${NAME}`.',
    zh: 'Claude Code 用它自己环境里的变量替换 `${NAME}`。先设置好变量再启动 Claude Code；没设置的话，Server 收到的是字面量 `${NAME}`。',
  },
  'claude-env-order': {
    en: 'Keep `--scope project` between the last `-e` and the server name. If the name comes right after `-e`, the CLI fails with “Invalid environment variable format”.',
    zh: '最后一个 `-e` 和 Server 名之间要隔着 `--scope project`。名字紧跟在 `-e` 后面时，命令会报 “Invalid environment variable format”。',
  },
  'codex-env-vars': {
    en: 'Codex does not pass your shell environment to stdio servers. `env_vars` forwards the listed variables, so their values stay out of config.toml. Without it, the server starts without them.',
    zh: 'Codex 不会把 shell 里的环境变量传给 stdio Server。`env_vars` 会转发列出的变量，值不用写进 config.toml。不写的话，Server 启动时拿不到这些变量。',
  },
  'codex-bearer': {
    en: 'Codex reads the token from this environment variable when it connects and sends it as `Authorization: Bearer …`.',
    zh: 'Codex 连接时从这个环境变量读取令牌，作为 `Authorization: Bearer …` 发送。',
  },
  'codex-startup-timeout': {
    en: 'Codex waits 10 seconds for a server to start by default. JVM servers can be slower, so the snippet raises `startup_timeout_sec`.',
    zh: 'Codex 默认只等 Server 启动 10 秒。JVM 上的 Server 可能更慢，所以片段里调大了 `startup_timeout_sec`。',
  },
  'cursor-scope': {
    en: 'Put this in `~/.cursor/mcp.json` for all projects, or in `.cursor/mcp.json` at the project root for one project.',
    zh: '写到 `~/.cursor/mcp.json` 对所有项目生效；写到项目根目录的 `.cursor/mcp.json` 只对该项目生效。',
  },
  'cursor-env': {
    en: 'Cursor replaces `${env:NAME}` with the environment variable, so the value does not go into the file.',
    zh: 'Cursor 会用环境变量替换 `${env:NAME}`，值不用写进文件。',
  },
  'cherry-dialog': {
    en: 'Cherry Studio has no config file to edit. Open Settings → MCP → MCP Servers → Add, choose import from JSON, and paste the snippet.',
    zh: 'Cherry Studio 没有要手改的配置文件。打开【设置】→【MCP】→【MCP 服务器】→【添加】，选择从 JSON 导入，粘贴这段内容。',
  },
  'cherry-placeholder': {
    en: 'Replace each `<YOUR_…>` placeholder after importing. Cherry Studio stores the value in its own settings, so blank it out in screenshots.',
    zh: '导入后把每个 `<YOUR_…>` 占位符换成真实值。Cherry Studio 把值存在自己的设置里，截图时记得遮住。',
  },
  'cherry-type': {
    en: 'Keep `"type": "streamableHttp"`. Without a type, Cherry Studio treats a URL that does not end in /mcp as an SSE server.',
    zh: '保留 `"type": "streamableHttp"`。不写 type 时，Cherry Studio 会把不以 /mcp 结尾的 URL 当成 SSE Server。',
  },
  'cherry-runtime': {
    en: 'Cherry Studio looks for npx and uvx in your login shell first, then falls back to its built-in Bun and uv (Settings → Environment dependencies).',
    zh: 'Cherry Studio 先在登录 shell 的环境里找 npx、uvx，找不到就用内置的 Bun 和 uv（【设置】→【环境依赖】）。',
  },
  'windows-npx-cmd': {
    en: 'On Windows, npx is a batch file (npx.cmd), so the command runs through `cmd /c`. This is common community practice; we have not tested it on Windows yet.',
    zh: 'Windows 上的 npx 是批处理文件（npx.cmd），所以命令通过 `cmd /c` 运行。这是社区通行做法，我们还没有在 Windows 上实测。',
  },
  'windows-json-backslash': {
    en: 'Inside JSON strings every backslash in a Windows path is doubled (`C:\\\\Users\\\\…`). The snippet already does this.',
    zh: 'JSON 字符串里，Windows 路径的每个反斜杠都要写两个（`C:\\\\Users\\\\…`）。片段里已经处理好了。',
  },
  'windows-toml-literal': {
    en: 'Windows paths are written in single quotes, which TOML reads literally. In double quotes, a backslash starts an escape and one bad escape breaks the whole file.',
    zh: 'Windows 路径用单引号括起来，TOML 会按字面读取。如果用双引号，反斜杠会被当成转义，一处转义出错，整个文件都解析失败。',
  },
  'windows-shell': {
    en: 'The command is quoted for PowerShell. In cmd.exe, single quotes do not work.',
    zh: '命令按 PowerShell 的规则加了引号。cmd.exe 不认单引号。',
  },
  'absolute-path': {
    en: 'Use an absolute path. Clients do not start the server in your project directory.',
    zh: '使用绝对路径。客户端不会在你的项目目录里启动 Server。',
  },
  'python-venv': {
    en: 'If the server has its own virtual environment, set the command to that environment’s interpreter (for example `.venv/bin/python`) by absolute path.',
    zh: '如果 Server 有自己的虚拟环境，把命令写成该环境里解释器的绝对路径（例如 `.venv/bin/python`）。',
  },
  'http-local-only': {
    en: 'This URL uses plain http on a non-local host. Anyone on the network path can read the traffic, including tokens. Use https.',
    zh: '这个 URL 对非本机地址使用明文 http，网络上的人可以看到流量，包括令牌。请改用 https。',
  },
  'not-tested': {
    en: 'Built from this client’s documentation and source code. We have not tested this client ourselves yet.',
    zh: '根据该客户端的文档和源码生成，我们还没有亲自测试过这个客户端。',
  },
};

export const ERROR_TEXT: Record<ErrorId, Text> = {
  name: {
    en: 'Name: use 1–64 letters, digits, hyphens or underscores.',
    zh: '名称：只能用 1–64 个字母、数字、连字符或下划线。',
  },
  target: { en: 'Fill in the package, path or URL.', zh: '请填写包名、路径或 URL。' },
  url: { en: 'The URL must start with http:// or https://.', zh: 'URL 必须以 http:// 或 https:// 开头。' },
  'env-name': {
    en: 'Environment variable names may contain only letters, digits and underscores, and cannot start with a digit.',
    zh: '环境变量名只能包含字母、数字和下划线，且不能以数字开头。',
  },
  'token-name': {
    en: 'The token variable name may contain only letters, digits and underscores.',
    zh: '令牌变量名只能包含字母、数字和下划线。',
  },
  transport: { en: 'This client does not support that transport.', zh: '这个客户端不支持该传输方式。' },
};
