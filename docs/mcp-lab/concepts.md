# MCP Lab：概念、迁移与规范（fork A）

用途：`learn/primitives`、`learn/transports`、`learn/stateless-and-mrtr`、`migrate/*`、`spec/*` 的 E2 证据。环境同 `docs/mcp-lab.md`（本机 arm64，Node 24.21，Python 3.13 + uv）。实验代码在会话 scratchpad 的 `fork-a/` 下，未进仓库；关键代码已原样写进页面。

## A1：TS server 2.4.0 的三种原语（HTTP，E2）

服务端：`McpServer` + `createMcpHandler(factory)` + `toNodeHandler()`（`@modelcontextprotocol/node` 2.1.2），监听 127.0.0.1:8101。注册了工具 `add`（带 `outputSchema`）、工具 `delete_note`（MRTR 确认）、资源 `config://app`、资源模板 `notes://{id}`、提示模板 `review-code`（参数 `code` 必填、`language` 可选）。构造时 `cacheHints: { 'tools/list': { ttlMs: 60000, cacheScope: 'public' } }`。

curl（带 `MCP-Protocol-Version: 2026-07-28`、`Mcp-Method`，`_meta` 带版本与空能力）结果：

| 请求 | 结果要点 |
|---|---|
| `tools/list` | `outputSchema` 带 `"additionalProperties":false`；`"ttlMs":60000,"cacheScope":"public"` |
| `resources/list` | 只列 `config://app`；`ttlMs:0`、`cacheScope:"private"`（未设 hint 时的默认值） |
| `resources/templates/list` | `{"uriTemplate":"notes://{id}",…}` |
| `resources/read`（`notes://42`，`Mcp-Name: notes://42`） | `{"uri":"notes://42","text":"note 42"}`，带 `ttlMs`/`cacheScope` |
| `prompts/list` | `arguments: [{"name":"code","required":true},{"name":"language","required":false}]` |
| `prompts/get` | `messages: [{"role":"user","content":{"type":"text","text":"Review this python code:\nx=1"}}]`；**不带** `ttlMs`/`cacheScope` |

## A2：Streamable HTTP 头校验与方法（TS 2.4.0，E2）

| 请求 | HTTP 状态 | 返回 |
|---|---|---|
| 缺 `Mcp-Method` | 400 | `-32020`，`Bad Request: the request headers and body disagree: the body names method tools/list but the required Mcp-Method header is absent` |
| `Mcp-Name: foo`，body `name: add` | 400 | `-32020`，`… the body carries params.name="add" but the Mcp-Name header names "foo"` |
| 头 `2025-11-25`，body `_meta` `2026-07-28` | 400 | `-32020`，`… the body envelope names protocol version 2026-07-28 but the MCP-Protocol-Version header names 2025-11-25` |
| 版本 `2099-01-01`（头与 body 一致） | 400 | `-32022`，`Unsupported protocol version: 2099-01-01`，`data: {"supported":["2026-07-28"],"requested":"2099-01-01"}` |
| 未知方法 `foo/bar` | 404 | `-32601 Method not found` |
| `ping` | 404 | `-32601 Method not found` |
| `logging/setLevel` | 404 | `-32601 Method not found` |
| `Accept: application/json`（不含 event-stream） | 200 | 正常返回（未强制 Accept） |
| `GET /mcp` | 405 | `allow: POST` |
| `DELETE /mcp` | 405 | `allow: POST` |
| 无 `MCP-Protocol-Version` 头、无 `_meta`、直接 `tools/list`（不先 initialize） | 200 | `text/event-stream`，`event: message` 一条，结果不带 `resultType`（`createMcpHandler` 默认的无状态旧版回退） |
| `server/discover` | 200 | `supportedVersions:["2026-07-28"]`，capabilities `tools/resources/prompts.listChanged:true` |

所有 2026-07-28 普通请求都返回 `Content-Type: application/json`（单个 JSON）。

## A3：`subscriptions/listen`（TS 2.4.0，E2）

请求 `notifications: {toolsListChanged:true, promptsListChanged:true, resourceSubscriptions:["config://app"]}`，`id: 9`。响应头 `content-type: text/event-stream`、`cache-control: no-cache, no-transform`、`x-accel-buffering: no`。第一条消息：

```
{"jsonrpc":"2.0","method":"notifications/subscriptions/acknowledged","params":{"notifications":{"toolsListChanged":true,"promptsListChanged":true},"_meta":{"io.modelcontextprotocol/subscriptionId":9}}}
```

`resourceSubscriptions` 被去掉（该资源未声明 subscribe 能力），与规范“确认的是服务端同意的子集”一致；subscriptionId 等于请求 id。流保持打开，curl 2 秒超时退出。

## A4：MRTR（E2）

TS 2.4.0，工具 `delete_note` 用 `inputRequired({ inputRequests: { confirm: inputRequired.elicit({...}) } })` 和 `acceptedContent(ctx.mcpReq.inputResponses, 'confirm', schema)`。

| 步骤 | 结果 |
|---|---|
| 客户端能力 `{}` 调用 | HTTP 400，`-32021`，`Cannot request input 'confirm' (elicitation/create): the request's client capabilities do not declare the required capability`，`data.requiredCapabilities: {"elicitation":{"form":{}}}` |
| 能力 `{"elicitation":{"form":{}}}` 调用 | HTTP 200，`resultType:"input_required"`，`inputRequests.confirm.method:"elicitation/create"`，`mode:"form"` |
| 新 id 重试，`inputResponses.confirm = {action:"accept",content:{confirm:true}}` | `resultType:"complete"`，`deleted 7` |
| 重试 `action:"decline"` | 再次返回 `input_required`（示例代码的写法决定） |

TS 客户端 2.4.0（`setRequestHandler('elicitation/create', …)`，能力 `elicitation.form`）通过 stdio 连同一份 server（`serveStdio(build)`）：

- 默认（legacy）：协商 2025-11-25，handler 被调用一次（`Delete note 7?`），结果 `deleted 7`。SDK 在旧协议下改发真正的服务端→客户端请求。
- `versionNegotiation: auto`：协商 2026-07-28，handler 同样被调用一次，结果相同。客户端在 `callTool()` 内部自动完成重试。

Python mcp 2.3.0：

- `ctx.elicit()`：legacy 正常；2026-07-28 下失败：`Cannot send 'elicitation/create': this transport context has no back-channel for server-initiated requests.`（-32600）。
- 改用解析器 `Annotated[Confirm, Resolve(ask_confirm)]`，`ask_confirm` 返回 `Elicit(...)`：legacy 与 2026-07-28 都成功。HTTP 下 `inputRequests` 的键为 `__main__:ask_confirm`，并带 `requestState`（`v1.` 开头的不透明串）；重试时回传 `inputResponses` + `requestState` 得到 `deleted 7`。
- Python HTTP：缺 `Mcp-Method` → 400，`-32020`，`mcp-method header does not match the request body's method`；`ping` → 404，`-32601`；`GET /mcp` → 400（与实验 5 一致）。

## A5：TS SDK v1 → v2（E2）

v1 示例：`@modelcontextprotocol/sdk@1.32.2` + `zod@3.25.76`，`McpServer` + raw shape `inputSchema` + `server.connect(new StdioServerTransport())`。

| server | 客户端 legacy | 客户端 auto |
|---|---|---|
| v1 原样 | 2025-11-25 | 2025-11-25（回退） |
| v2 + `serveStdio(factory)` | 2025-11-25 | 2026-07-28 |
| v2 + `server.connect(new StdioServerTransport())`（v2 仍从 `@modelcontextprotocol/server/stdio` 导出该类） | 2025-11-25 | 2025-11-25（回退） |

结论：v2 包里 `connect()` 写法仍可运行，但只服务 2025 客户端；要服务 2026-07-28 必须换成 `serveStdio()`（或 HTTP 的 `createMcpHandler()`）。官方升级指南原文也这样写。

codemod：`npx -y @modelcontextprotocol/codemod@2.4.0 v1-to-v2 .`（`bin: mcp-codemod`）在 v1 示例上：

- 改写 import 为 `@modelcontextprotocol/server` 与 `@modelcontextprotocol/server/stdio`；raw shape 包成 `z.object()`（两条 `[INFO]`）。
- `package.json`：删 `@modelcontextprotocol/sdk`，加 `@modelcontextprotocol/server ^2.4.0`；警告 `zod range '3.25.76' cannot satisfy v2's floor: zod >=4.2.0 is required…`。
- **保留** `server.connect(transport)`，所以 codemod 之后仍只服务 2025 客户端。
- 不升级 zod 直接跑：`tools/call` 正常，`tools/list` 失败：`Schema appears to be from zod 3, which the SDK cannot convert to JSON Schema. Upgrade to zod >=4.2.0, or wrap your JSON Schema with fromJsonSchema().`
- `@modelcontextprotocol/server` 2.4.0 的 `dependencies.zod` 为 `^4.2.0`，`engines.node >=20`。

## A6：stdio 上的 2026-07-28 原始消息（TS 2.4.0，E2）

向 `serveStdio` server 的 stdin 逐行写入带 `_meta` 的 `server/discover` 与 `tools/call`，不先 `initialize`：两行响应都带 `resultType:"complete"` 与 `_meta` serverInfo；`server/discover` 带 `ttlMs:0`、`cacheScope:"private"`。

## A7：规范 schema 与差异

- 来源：`github.com/modelcontextprotocol/modelcontextprotocol` 提交 `9850cae8923b0ee3d19a4476f1010b97aa161a55`（2026-10-28），`schema/2025-11-25/schema.json` 与 `schema/2026-07-28/schema.json`，SHA-256 见 `vendor/mcp-schema/SOURCES.md`。
- 两版都是 JSON Schema 2020-12，定义放在 `$defs`；2025-11-25 有 145 个定义，2026-07-28 有 155 个；删除 32 个、新增 42 个、改动 76 个（`sites/mcpdev-org/src/lib/spec-diff.ts` 在构建时计算）。
- 弃用功能登记表（`/specification/2026-07-28/deprecated`）：Roots、Sampling、Logging、DCR 的最早删除为“2027-07-28 当天或之后发布的第一个修订版”；HTTP+SSE 为“SEP-2596 进入 Final 后三个月”。`gh pr view 2596`：merged 2026-05-18，标签含 `final`。

## A8：HTTP 上的客户端互通（E2，arm64）

Server：`ts2/http.ts`，`createMcpHandler(factory)` + `toNodeHandler()`，监听 `127.0.0.1:8101/mcp`；调用 `add {a:2,b:3}`。

| 客户端 | 协商出的版本 | `structuredContent` |
|---|---|---|
| `@modelcontextprotocol/client` 2.4.0，默认（`legacy`） | 2025-11-25 | `{"sum":5}` |
| `@modelcontextprotocol/client` 2.4.0，`versionNegotiation: { mode: 'auto' }` | 2026-07-28 | `{"sum":5}` |
| `@modelcontextprotocol/sdk` 1.32.2 `StreamableHTTPClientTransport`（`ts1/v1-http-client.ts`） | 2025-11-25 | `{"sum":5}` |

结论：同一个 `createMcpHandler` 端点同时服务 v1 客户端、v2 默认客户端和 v2 auto 客户端。
