# MCP Lab：错误大全与报错查找（fork E）

用途：`sites/mcpdev-org/src/content/docs/{en,zh}/errors/` 下 30 个条目的证据。环境同 `docs/mcp-lab.md`（本机 OrbStack Linux，**arm64**，Node 24.21.0，Python 3.13.5 + uv）。日期 2026-10-29。所有端口在 8500–8599 之间，实验结束后按 PID 结束进程。

证据等级：E2 = 用 SDK 在本机复现；E3 = 用真实客户端（Codex CLI）在本机复现；E1 = 只引用一手来源。本批 30 条全部是 E2 或 E3，没有只靠 E1 的条目。

## 实验用的程序

都在会话 scratchpad（`fork-e/`）里，没有进仓库。

| 文件 | 内容 |
|---|---|
| `ts/package.json` | `@modelcontextprotocol/server`、`client` 2.4.0，`node` 2.1.2，`express` 2.0.2，`sdk` 1.32.2，`express` 5.3.0，`zod` 4.6.7 |
| `ts/modern.mjs` | 8502。`createMcpHandler(factory)` + `toNodeHandler`，前面套 `localhostHostValidation()` / `localhostOriginValidation()`。工具 `add`、`bad_output`（结构不符）、`text_only`（有 outputSchema 无 structuredContent）、`slow`、`boom`；资源 `greeting://hello` |
| `ts/http.mjs` | 8501。旧写法：`createMcpExpressApp()` + 每个请求 `new NodeStreamableHTTPServerTransport({ sessionIdGenerator: undefined })`，只注册 `app.post('/mcp')` |
| `ts/auth.mjs` | 8503。对所有请求回 `401`，带 `WWW-Authenticate: Bearer resource_metadata=…` 和 `{"error":"invalid_token","error_description":"Missing or invalid access token"}` |
| `ts/hc.mjs` / `ts/hc1.mjs` | v2 / v1 HTTP 客户端探针（`node hc.mjs <url> legacy|auto|pin [call]`） |
| `ts/sc1.mjs` / `ts/sc2.mjs` | v1 / v2 stdio 客户端探针 |
| `ts/enoent.mjs` | 三种 spawn 失败 |
| `ts/lp.mjs` | 对无提示模板的 Server 调 `listPrompts()`（v1 与 v2） |
| `ts/v1res.mjs` | v1 SDK 的 stdio Server，资源 `greeting://hello` |
| `v2only/` | 只装 `@modelcontextprotocol/server` 2.4.0，跑三种 v1 导入 |
| `py/err_server.py` | 8510。`MCPServer` + `mcp.run("streamable-http", host="127.0.0.1")`，工具 `add(a: float, b: float)`，资源 `greeting://hello`。用 `uv run --project examples/mcp/python/hello-server` 运行（mcp 2.3.0）。注意：最初命名为 `http.py`，遮蔽了标准库 `http`，报 `cannot import name 'MCPServer' from partially initialized module`，改名后正常 |
| `py/err_allow.py` | 8511。同上，加 `TransportSecuritySettings(allowed_hosts=["mcp.example.com","127.0.0.1:*"], allowed_origins=["https://app.example.com"])` |
| `hang.mjs` / `slow.mjs` | 永不回应的“Server”/ 20 秒后退出的“Server”，用于 Codex 启动超时 |
| `codex-bad/config.toml` | 写错的 Windows 路径，配合临时 `CODEX_HOME` |
| `tui.py` | 用 pty + pyte 抓 Codex TUI 屏幕：`uv run --quiet --no-project --with pyte python tui.py <CODEX_HOME> <秒数> [-c …]` |

## 实验 E-1：stdio 启动失败（E2）

- `node ts/enoent.mjs`（v2 客户端）：
  - `command: 'npx -y some-mcp-server'` → `spawn npx -y some-mcp-server ENOENT`
  - `command: 'no-such-command-xyz'` → `spawn no-such-command-xyz ENOENT`
  - `command: 'node', cwd: '/nonexistent-dir'` → `spawn node ENOENT`（`node` 实际存在）
  - v1 客户端（`sc1.mjs no-such-command-xyz`）同样是 `spawn no-such-command-xyz ENOENT`。
- 交叉引用 fork D（`docs/mcp-lab/clients-debug.md` 实验 D1）：Claude Code 2.1.312 `claude mcp list` → `Issue: ENOENT: Executable not found in $PATH: "no-such-command-xyz"`。
- Windows 的 `cmd /c` 写法**未在 Windows 上测试**，页面依据 Node.js 文档《Spawning .bat and .cmd files on Windows》，并注明。

## 实验 E-2：请求超时与 stdout 污染（E2）

- `slow` 工具睡 5 秒，v2 客户端 `callTool(params, { timeout: 2000 })` → `SdkError`，code `REQUEST_TIMEOUT`，message `Request timed out`。v1 客户端同条件 → `McpError: MCP error -32001: Request timed out`。
- 两个 SDK 源码里 `DEFAULT_REQUEST_TIMEOUT_MSEC = 60000`；v2 有 `resetTimeoutOnProgress` 选项。
- `ts/banner-server.mjs`：启动时 `console.log('Server starting...')`，之后是正常 Server。
  - v1 客户端 `onerror` 收到 `SyntaxError: Unexpected token 'S', "Server starting..." is not valid JSON`，**随后仍然连接成功**并列出工具。
  - v2 客户端静默忽略这一行。
  - 只打印 banner、从不处理请求的变体 → v1 客户端超时（`-32001`）。

## 实验 E-3：Node / Python 启动类错误（E2）

- 端口冲突：同一端口起两份。
  - `node ts/modern.mjs`（第二份）→ `Error: listen EADDRINUSE: address already in use 127.0.0.1:8502`
  - Python → `ERROR:    [Errno 98] error while attempting to bind on address ('127.0.0.1', 8510): [errno 98] address already in use`
  - macOS 的 errno 48 **未测**，页面已注明。
- `node --no-strip-types server.ts`（Node 24.21）→ `TypeError [ERR_UNKNOWN_FILE_EXTENSION]: Unknown file extension ".ts" for …/server.ts`。`--no-experimental-strip-types` 结果相同。
- `python3 -I -c "import mcp"`（系统 Python，未装 SDK）→ `ModuleNotFoundError: No module named 'mcp'`。不加 `-I` 时当前目录干扰了结果，所以用 `-I` 和隔离的 uv 环境复核。
- mcp 2.3.0 下：
  - `from mcp.server.fastmcp import FastMCP` → `ModuleNotFoundError: No module named 'mcp.server.fastmcp'. This is mcp 2.x, where FastMCP was renamed to MCPServer (from mcp.server.mcpserver import MCPServer) and other APIs changed; see the migration guide at https://py.sdk.modelcontextprotocol.io/v2/migration/#fastmcp-renamed-to-mcpserver or pin 'mcp<2' to keep running v1 code.`
  - `from mcp.server import FastMCP` → `ImportError: cannot import name 'FastMCP' from 'mcp.server' (…)`
- `v2only/`（只装 server 2.4.0）：
  - `v1import.mjs` → `Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@modelcontextprotocol/sdk' imported from …`
  - `v1subpath.mjs` → `Error [ERR_PACKAGE_PATH_NOT_EXPORTED]: Package subpath './mcp.js' is not defined by "exports" in …/@modelcontextprotocol/server/package.json`
  - `v1named.mjs` → `SyntaxError: The requested module '@modelcontextprotocol/server' does not provide an export named 'StdioServerTransport'`

## 实验 E-4：Streamable HTTP 请求头（E2，curl）

请求体统一为 2026-07-28 的 `tools/list`（版本放在 `_meta`），对 8502（TS `createMcpHandler`）和 8510（Python 2.3.0）各发一遍。

| 改动 | TS 8502 | Python 8510 |
|---|---|---|
| 正常（四个请求头齐全） | `200` | `200` |
| `content-type: text/plain` | `415` `{"code":-32000,"message":"Unsupported Media Type: Content-Type must be application/json"}` | `400` `Invalid Content-Type header` |
| 请求体是坏 JSON | `400` `-32700` `Parse error: Invalid JSON` | `400` `-32700` `Parse error` |
| `Origin: https://evil.example.com` | `403` `Invalid Origin: evil.example.com` | `403` `Invalid Origin header` |
| `Origin: http://localhost:8504` | `200` | `200` |
| `Host: evil.example.com` | `403` `Invalid Host: evil.example.com` | `421` `Invalid Host header` |
| `GET /mcp` | `405` `Method not allowed.` | `400` `Bad Request: Missing session ID` |
| `OPTIONS`（CORS 预检） | `405`，无 `Access-Control-*` | `405`，无 `Access-Control-*` |
| 缺 `Mcp-Method` | `400` `-32020` `Bad Request: the request headers and body disagree: the body names method tools/list but the required Mcp-Method header is absent` | `400` `-32020` `mcp-method header does not match the request body's method` |
| `Mcp-Method: tools/call` | `… but the Mcp-Method header names tools/call` | 同上一行 |
| 缺 `MCP-Protocol-Version` | `… the body envelope names protocol version 2026-07-28 but the required MCP-Protocol-Version header is absent` | `400` `-32600` `Bad Request: Missing session ID` |
| 版本 `2099-01-01` | `400` `-32022` `Unsupported protocol version: 2099-01-01`，`data.supported ["2026-07-28"]` | `400` `-32022` `Unsupported protocol version` |
| 方法 `foo/bar` | `404` `-32601` `Method not found` | `404` `-32601` `Method not found`，`"data":"foo/bar"` |
| `accept: application/json`（2026 请求） | `200` | `406`，**响应体为空** |
| 不带 `Accept`（2026 请求） | `200` | `200` |
| `accept: */*`（2026 请求） | — | `200` |
| 2025 `initialize`，`accept: application/json` | `406` `-32000` `Not Acceptable: Client must accept both application/json and text/event-stream` | `406` `-32600` 同文 |

- 旧写法 8501：2026 请求 → `400` `Bad Request: Unsupported protocol version: 2026-07-28 (supported versions: 2025-11-25, 2025-06-18, 2025-03-26, 2024-11-05, 2024-10-07)`；任何缺 `Accept` 的请求都是 `406`；`GET /mcp` → Express `404`。
- 8511（允许列表）：`Host: mcp.example.com` → `200`，其他 Host 仍 `421`；`Origin: https://app.example.com` → `200`，其他来源仍 `403`。
- 规范核对（2026-10-29 取 `basic/transports/streamable-http`）：`Accept` 必须同时列出两种类型；`Origin` 无效必须 `403`；GET/DELETE 应 `405`；缺/不符的元数据请求头必须 `400` + `-32020`；不支持的版本 `400` + `UnsupportedProtocolVersionError`；未知方法 `404` + `-32601`。规范**没有**规定 `Content-Type` 错误或 `Accept` 错误时的状态码，页面按此措辞。

## 实验 E-5：浏览器 CORS（E2，Chromium）

在 8504 端口提供一个测试页面，用 headless Chromium（`/usr/bin/chromium` + playwright-core）打开它，在页面里 `fetch('http://127.0.0.1:8502/mcp', { method: 'POST', … })`：

```text
Access to fetch at 'http://127.0.0.1:8502/mcp' from origin 'http://localhost:8504' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

页面里 `fetch` 抛 `TypeError: Failed to fetch`。同一请求用 Node 发出成功。

## 实验 E-6：客户端看到的 HTTP 错误（E2）

| 场景 | v1 客户端（`hc1.mjs`） | v2 客户端（`hc.mjs`） |
|---|---|---|
| URL 写成 `http://127.0.0.1:8501/`（Express 只有 `/mcp`） | `Streamable HTTP error: Error POSTing to endpoint: <!DOCTYPE html>…<pre>Cannot POST /</pre>…`，code `404` | `Error POSTing to endpoint: <!DOCTYPE html>…`，code `CLIENT_HTTP_NOT_IMPLEMENTED` |
| 端口无人监听（8599） | `TypeError: fetch failed`，cause `ECONNREFUSED` | legacy 同左；`auto` → `Version negotiation probe failed: fetch failed`（`ERA_NEGOTIATION_FAILED`） |
| 8503（总是 401） | `Streamable HTTP error: Error POSTing to endpoint: {"error":"invalid_token",…}`，code `401` | legacy → `Error POSTing to endpoint: {"error":"invalid_token",…}`；`auto` → `Version negotiation failed: the server requires authorization (HTTP 401)`（`CLIENT_HTTP_AUTHENTICATION`） |
| Inspector 2.12.0 `--cli http://127.0.0.1:8503/mcp`（无 TTY） | `{"error":{"code":"auth_required","message":"Interactive OAuth requires a TTY on stdin or stderr (or MCP_AUTO_OPEN_ENABLED=true). For CI/non-interactive runs use --stored-auth-only."}}` | |
| 8501（旧写法） | 正常 | legacy 正常；`auto` 回退并连上 2025-11-25；`pin` 失败 |

版本锁定失败（Java SDK 2.1.0 示例）沿用 `docs/mcp-lab.md` 实验 1：`Version negotiation failed: the server did not offer pinned protocol version 2026-07-28 via server/discover (no fallback in pin mode)`。

## 实验 E-7：工具与资源错误（E2）

- 参数校验：
  - TS `add({ a: 'x', b: 3 })` → `isError: true`，`Input validation error: Invalid arguments for tool add: a: Invalid input: expected number, received string`；`a: "2"` 同样被 Zod 拒绝。
  - Python `add(a="x")` → `isError: true`，`Error executing tool add: 1 validation error for addArguments … [type=float_parsing, input_value='x', input_type=str]`；`a: "2"` 被 Pydantic 接受，返回 `5.0`。
- 输出校验（TS）：
  - `bad_output` → `Output validation error: Invalid structured content for tool bad_output: sum: Invalid input: expected number, received undefined`
  - `text_only` → `Output validation error: Tool text_only has an output schema but no structured content was provided`
- 未知工具：TS → JSON-RPC 错误 `-32602` `Tool nope not found`（v1 客户端显示 `MCP error -32602: Tool nope not found`）；Python → `isError: true` 的结果 `Unknown tool: nope`。
- 未知资源 `greeting://nope`：TS v2 → `-32602` `Resource not found: greeting://nope`（2025 与 2026 连接相同）；v1 Server（`v1res.mjs`）→ `MCP error -32602: Resource greeting://nope not found`（客户端再包一层时会出现两个 `MCP error -32602:` 前缀）；Python → `-32602` `Unknown resource: greeting://nope`。2025-11-25 规范推荐 `-32002`，2026-07-28 changelog 改为 `-32602`。
- `lp.mjs`：v1 客户端 → `MCP error -32601: Method not found`；v2 客户端不发请求，记录 `Client.listPrompts() called but server does not advertise prompts capability - returning empty list` 并返回空列表。

## 实验 E-8：Codex CLI 0.164.0（E3）

全部用临时 `CODEX_HOME`，没有碰 `~/.codex`。

- `codex mcp list`，`config.toml` 第 3 行写 `args = ["D:\dev\server.js"]` →
  `Error: failed to load bootstrap configuration` / `…config.toml:3:13: missing escaped value, expected \`b\`, \`e\`, \`f\`, \`n\`, \`r\`, \`\\\`, \`"\`, \`x\`, \`u\`, \`U\`` / `TOML parse error at line 3, column 13`。
- 写 `"C:\Users\me\server.js"` → `…config.toml:3:14: too few unicode value digits, expected unicode hexadecimal value` / `TOML parse error at line 3, column 14`。
- 改成单引号 `'D:\dev\server.js'` → 正常加载，路径原样显示。
- TUI（`tui.py`；首屏的更新提示发 `2` + 回车跳过；`F2` = `\x1bOQ` 打开警告面板，右方向键翻页；pyte 重建屏幕避免增量重绘丢字）：
  - 不存在的命令 `ghost` → ``MCP client for `ghost` failed to start: MCP startup failed: No such file or directory (os error 2)``
  - `hang.mjs` → ``MCP client for `hang` timed out after 30 seconds. Add or adjust `startup_timeout_sec` in your config.toml:`` 后跟 `[mcp_servers.hang]` / `startup_timeout_sec = XX`
  - 汇总 → `MCP startup incomplete (failed: ghost, hang)`
  - `-c mcp_servers.hang.startup_timeout_sec=5` → `timed out after 5 seconds`
  - `-c mcp_servers.hang.startup_timeout_ms=4000` → 20 秒内无变化（看不出生效）
  - 第一次用 `slow.mjs`（20 秒后退出）得到的是连接关闭而不是超时，所以改用永不退出的 `hang.mjs`。
- `codex exec --json` 下，启动失败的 Server 被**静默省略**，事件流里没有任何警告；只读检索 `~/.codex/logs_2.sqlite` 也没找到对应记录。
- 批准：沿用 Phase 0 实验，`codex exec` 调 MCP 工具 → `MCP tool call requires approval, but approval policy is never`；加 `-c 'mcp_servers.hello-ts.default_tools_approval_mode="approve"'` 后 `add` 返回 `{"sum":5}`。
- 一手/社区来源（2026-10-29 访问）：
  - openai/codex#11851 的报错是 `timed out after 10 seconds`，和 0.164.0 实测的 30 秒不同，页面让读者以自己报错里的数字为准。
  - OpenAI 社区帖 1389631：Windows 上的 Codex 桌面版因 TOML 转义错误停在加载界面，界面无报错，日志里是 `failed to reload config: …config.toml:150:77:` + `missing escaped value…`。

> 给 `clients/codex.mdx`：页面写“Codex gives each server 10 seconds to start”。0.164.0 实测默认是 30 秒，`startup_timeout_ms` 看不出效果。

## 实验 E-9：报错查找（matcher 与页面）

- `src/lib/error-match.ts`：归一化（小写、统一引号和破折号、去掉 ANSI 颜色、合并空白），把绝对路径换成 `<path>`。字面 pattern 命中得 `10 + min(长度,80)/2` 分，正则命中得 30 分，按分数再按 id 排序。
- 索引在构建时生成（`/errors-index/{en,zh}.json`），`causes` 的锚点若找不到对应标题，构建直接失败。
- `tests/mcpdev-org/errors/*.json`：全部输入，每条要求在 en 和 zh 两个索引里都排第一，且不能与第二名同分。调参记录：401 的 `Error POSTing to endpoint: {"error":"invalid_token"…}` 最初输给 endpoint-404（22.5 对 16.5），给 401 加了正则 `invalid_token` 后通过。
- `scripts/checks/mcp-errors.ts` 另外检查 en/zh 条目一致、match 规则一致、每个条目至少有一条测试。
- headless Chromium（dist 快照用 `python3 -m http.server 8520` 提供）：en/zh 各两条粘贴输入，第一条结果都正确；无匹配时显示提示文字；1280 和 390 宽、亮/暗主题截图，无横向滚动，无控制台错误。

## 没有做成条目的候选

| 候选 | 原因 |
|---|---|
| `Parse error` (-32700) 单独一条 | 本机两种 Server 都复现了，但只在手写请求时出现，并入 415 条目 |
| `cannot import name 'FastMCP'` 单独一条 | 与 `mcp.server.fastmcp` 合并 |
| v1 子路径 `ERR_PACKAGE_PATH_NOT_EXPORTED` 单独一条 | 并入 `ts-v1-import-paths` |
| Windows 的 `spawn npx ENOENT` / `cmd /c` 实测 | 没有 Windows 机器（PVE 未用），只能引用 Node.js 文档 |
| macOS 的 `[Errno 48]` | 没有 macOS 机器，页面注明未测 |
