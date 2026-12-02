# MCP Lab 记录

用途：MCPDev（`sites/mcpdev-org`）的 E2/E3 证据。每条页面结论都应能在这里找到对应的命令和输出。

## 环境（2026-10-29）

| 项 | 值 |
|---|---|
| 机器 | 本机（OrbStack Linux），**arm64**，Linux 7.2.12 |
| Node | v24.21.0 |
| Python | 3.13.5，uv |
| Java | OpenJDK 25.0.4.1，Maven 3.9.9（示例编译目标 Java 17） |
| Go | 1.24.4，构建时由 Go 工具链自动切换到 1.25（go-sdk v1.8.0 要求 `go 1.25.0`） |
| PVE | 未使用。宿主 2026-10-29 可用内存约 372MB，x86_64 与 Windows 实测待腾出内存后再做 |

## 包版本核实（2026-10-29，查询包仓库）

| 包 | 最新稳定版 | 备注 |
|---|---|---|
| `@modelcontextprotocol/server` / `client` | 2.4.0（2026-10-23） | README：“v2 … the stable release line, implementing the 2026-07-28 MCP spec”；`engines.node >=20` |
| `@modelcontextprotocol/node` | 2.1.2 | Streamable HTTP 的 Node 适配 |
| `@modelcontextprotocol/express` | 2.0.2 | |
| `@modelcontextprotocol/sdk`（v1） | 1.32.2（2026-10-23 仍有发布） | |
| `@modelcontextprotocol/inspector` | 2.12.0；`next` 标签为 2.0.0-rc.3，`v1-latest` 为 1.0.3 | `engines.node >=22.19.0` |
| `@modelcontextprotocol/ext-apps` | 2.0.4 | |
| PyPI `mcp` | 2.3.0（Python ≥3.10）；1.x 最新 1.30.0 | 2.x 中 `FastMCP` 改名为 `MCPServer` |
| Maven `io.modelcontextprotocol.sdk:mcp` | 2.1.0；2.2.0-M1 预发布 | `ProtocolVersions` 最高 `2025-11-25` |
| Maven `spring-ai-starter-mcp-server-webmvc` | 2.0.2；2.1.0-RC1 预发布 | 未测 |
| Go `github.com/modelcontextprotocol/go-sdk` | v1.8.0（2026-09-04） | `latestProtocolVersion = "2026-07-28"` |

## 实验 1：四种 SDK 的协议协商（E2，arm64）

命令：`pnpm test:examples`（`examples/mcp/test.sh` → `examples/mcp/harness/src/probe.ts`）。客户端为 `@modelcontextprotocol/client@2.4.0`，每个 server 以三种方式连接，并调用 `add(2,3)`。

| server | 默认（legacy） | `versionNegotiation: auto` | `pin: 2026-07-28` |
|---|---|---|---|
| TS server 2.4.0 | 2025-11-25 | 2026-07-28 | 2026-07-28 |
| Python mcp 2.3.0 | 2025-11-25 | 2026-07-28 | 2026-07-28 |
| Java mcp 2.1.0 | 2025-11-25 | 2025-11-25（自动回退） | 失败：`Version negotiation failed: the server did not offer pinned protocol version 2026-07-28 via server/discover (no fallback in pin mode)` |
| Go go-sdk v1.8.0 | 2025-11-25 | 2026-07-28 | 2026-07-28 |

结论：

- TS 客户端 v2 的 `versionNegotiation` **默认是 `'legacy'`**（类型定义注释：“no negotiation: the plain 2025 connect sequence”）。不设置就不会用 2026-07-28。
- TS、Python、Go 的 server 同时服务新旧两种客户端。
- Java SDK 2.1.0 只支持到 2025-11-25。
- 原始报告：`examples/mcp/report.json`。

## 实验 2：MCP Inspector 2.12.0（E2，arm64）

- 三种前端：`--web`（默认）、`--cli`、`--tui`；模式参数必须放在其他参数之前。
- 直接给命令或 URL 的临时运行，`--protocol-era` **默认 `legacy`**；可选 `legacy` / `auto` / `modern`。
- 新协议下结果带 `_meta["io.modelcontextprotocol/serverInfo"]`，旧协议没有。
- `--cli … --protocol-era modern` 连 Java 示例：输出 `{"error":{"code":"error","message":"Version negotiation failed: …"}}`，退出码 1。
- web：`http://127.0.0.1:6274?MCP_INSPECTOR_API_TOKEN=<token>`，MCP Apps 沙箱 `http://127.0.0.1:6275/sandbox`；另监听 127.0.0.1:6278。
- Linux 无系统钥匙串时提示：秘密以未加密文件存放在 `~/.mcp-inspector/secrets.json`（权限 0600），可用 `MCP_INSPECTOR_SECRET_STORE` 选择存储方式。
- 临时运行时页面提示“Read-only session”；打开服务器卡片上的开关才会连接；连接后卡片显示 `MCP 2026-07-28`，消息面板标 `MODERN`，可见 `subscriptions/listen` 与 `tools/list`。
- 截图：`sites/mcpdev-org/src/assets/lab/inspector-2.12-connected-modern.webp`（`--protocol-era auto` 连接 TS 示例）。

## 实验 3：stdio 故障的报错原文（E2，arm64）

| 情况 | v1 客户端 `@modelcontextprotocol/sdk@1.32.2` | v2 客户端 `@modelcontextprotocol/client@2.4.0` |
|---|---|---|
| server 启动后立即退出（`process.exit(1)`） | `McpError` code -32000：`MCP error -32000: Connection closed`（14ms） | `SdkError` code `CONNECTION_CLOSED`：`Connection closed`（15ms） |
| server 往 stdout 打横幅、且不回应 | `MCP error -32001: Request timed out`（8s 超时） | `SdkError` `REQUEST_TIMEOUT`：`Request timed out` |
| 命令不存在 | `spawn no-such-command-xyz ENOENT` | 同左 |
| v1 客户端连 v2 TS server | 正常连接，`{ name: 'hello-ts', version: '1.0.0' }` | — |

## 实验 4：Codex CLI 0.164.0（E3，arm64）

- `CODEX_HOME=<临时目录> codex mcp add hello-ts -- node <path>/server.ts` 写出：

  ```toml
  [mcp_servers.hello-ts]
  command = "node"
  args = ["<path>/server.ts"]
  ```

  `--env K=V` 写到 `[mcp_servers.<name>.env]`；`--url … --bearer-token-env-var DEMO_TOKEN` 写出 `url` 与 `bearer_token_env_var`。
- `codex mcp list` 把 env 值显示为 `*****`。
- `codex exec`（非交互）用 `-c` 注入 server，未改用户配置：
  - 默认：工具调用失败，`MCP tool call requires approval, but approval policy is never`。
  - 加 `-c 'mcp_servers.hello-ts.default_tools_approval_mode="approve"'`：调用成功，结果 `{"sum":5}`，模型回答 `5`。
- `codex exec` 在 stdin 未关闭时会等待（`Reading additional input from stdin...`），脚本里要 `< /dev/null`。
- 二进制中同时存在 `startup_timeout_sec` 与 `startup_timeout_ms` 字符串，哪个生效未测。
- Windows 路径转义问题未测（无 Windows 环境）。

## 实验 5：Python mcp 2.3.0 的 HTTP 传输（E2，arm64）

- `mcp.run("streamable-http", host="127.0.0.1", port=8931)`：Inspector `--protocol-era legacy|auto|modern` 三种都能调用 `add`。
- `mcp.run("sse", host="127.0.0.1", port=8932)`：2.3.0 仍可用；Inspector `/sse` + `legacy` 正常；`/sse` + `modern` 也返回了带 `_meta` serverInfo 的结果，原因未查清，页面不据此下结论。
- `GET /mcp` → 400。
- curl 直接发 `tools/list`（`_meta` 带 2026-07-28 版本与能力、`Mcp-Method` 头）但**不带 `MCP-Protocol-Version` 头**：`{"error":{"code":-32600,"message":"Bad Request: Missing session ID"}}`。
- 加上 `MCP-Protocol-Version: 2026-07-28` 头：无需握手直接返回工具列表，结果带 `resultType: "complete"`、`ttlMs: 0`、`cacheScope: "private"`。
- `server/discover` 返回 `supportedVersions: ["2026-07-28"]` 与 capabilities。

## MVP 阶段的实验记录（2026-10-29）

按区分文件记录，编号前缀对应文件：

| 文件 | 范围 | 编号 |
|---|---|---|
| [`mcp-lab/concepts.md`](mcp-lab/concepts.md) | 概念、迁移、规范 diff | A1–A8 |
| [`mcp-lab/servers-ts-python-apps.md`](mcp-lab/servers-ts-python-apps.md) | TS / Python Server、MCP Apps | B1–B6 |
| [`mcp-lab/java-go-deploy.md`](mcp-lab/java-go-deploy.md) | Spring AI、Go、Docker + nginx、OAuth | C1–C4 |
| [`mcp-lab/clients-debug.md`](mcp-lab/clients-debug.md) | Claude Code、Codex、Cursor、Cherry Studio、日志、stdio 排查、配置生成器 | D1–D6 |
| [`mcp-lab/errors.md`](mcp-lab/errors.md) | 错误大全 | 实验 E-1 起 |

全部示例的回归：`pnpm test:examples`（`examples/mcp/servers.json`，含 stdio 与 Streamable HTTP 两种入口）。
