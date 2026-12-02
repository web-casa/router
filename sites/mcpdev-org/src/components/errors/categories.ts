// Error-catalog groups for the hub list and the lookup results. The content schema has no
// category field, so the grouping lives here, keyed by the stable error id (the file slug).

export const CATEGORIES = ['startup', 'http', 'protocol', 'client', 'upgrade', 'auth'] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, { en: string; zh: string }> = {
  startup: { en: 'Server startup and stdio', zh: 'Server 启动与 stdio' },
  http: { en: 'HTTP transport', zh: 'HTTP 传输' },
  protocol: { en: 'Protocol, versions and tools', zh: '协议、版本与工具调用' },
  client: { en: 'Client configuration', zh: '客户端配置' },
  upgrade: { en: 'SDK upgrades', zh: 'SDK 升级' },
  auth: { en: 'Authorization', zh: '鉴权' },
};

export const ERROR_CATEGORY: Record<string, Category> = {
  'stdio-connection-closed': 'startup',
  'spawn-enoent': 'startup',
  'request-timed-out': 'startup',
  'stdout-not-valid-json': 'startup',
  eaddrinuse: 'startup',
  'unknown-file-extension-ts': 'startup',
  'no-module-named-mcp': 'startup',
  'not-acceptable-406': 'http',
  'method-not-allowed-405': 'http',
  'missing-session-id': 'http',
  'unsupported-media-type-415': 'http',
  'invalid-host-header': 'http',
  'invalid-origin': 'http',
  'cors-blocked': 'http',
  'endpoint-404': 'http',
  'fetch-failed': 'http',
  'version-negotiation-failed': 'protocol',
  'unsupported-protocol-version': 'protocol',
  'header-mismatch': 'protocol',
  'method-not-found': 'protocol',
  'tool-input-validation-error': 'protocol',
  'tool-output-validation-error': 'protocol',
  'tool-not-found': 'protocol',
  'resource-not-found': 'protocol',
  'codex-tool-call-requires-approval': 'client',
  'codex-config-toml-parse-error': 'client',
  'codex-mcp-startup-timeout': 'client',
  'no-module-named-mcp-server-fastmcp': 'upgrade',
  'ts-v1-import-paths': 'upgrade',
  'unauthorized-401': 'auth',
};

export const categoryOf = (id: string): Category => ERROR_CATEGORY[id] ?? 'protocol';
