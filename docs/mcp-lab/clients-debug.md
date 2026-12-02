# MCP Lab：客户端、调试与配置生成器（fork D）

用途：`clients/claude-code`、`clients/cursor`、`clients/cherry-studio`、`debug/logs`、`debug/stdio-checklist`、`tools/config` 的证据。环境同 `docs/mcp-lab.md`（本机 OrbStack Linux，arm64，Node 24.21.0，系统另有 `/usr/bin/node` v20.19.2）。日期 2026-10-29。

实验用的故障 Server 都在会话 scratchpad 里，没有进仓库：

| 文件 | 行为 |
|---|---|
| `banner.ts` | 启动时 `console.log` 一行文字，之后是正常的 stdio Server |
| `stdout-in-tool.ts` | 工具执行时 `console.log` 一行文字 |
| `partial-write.ts` | 工具执行时 `process.stdout.write('working... ')`，**不带换行** |
| `json-noise.ts` | 启动时往 stdout 打一行合法 JSON（不是 JSON-RPC） |
| `needs-env.ts` | 没有 `DEMO_API_KEY` 就向 stderr 打印原因并 `exit(1)` |
| `env-check.ts` | `DEMO_API_KEY` 不等于 `abc123` 就打印实际值并 `exit(1)`；否则提供 `add` 工具 |
| `print_banner.py` | Python `MCPServer`，启动时和工具里都 `print()` |

## 实验 D1：Claude Code 2.1.312 的 `claude mcp`（E3，arm64）

全部在临时目录里做，并设置 `CLAUDE_CONFIG_DIR=<临时目录>`，这样 local/user 作用域写到临时的 `.claude.json`，没有碰用户自己的 `~/.claude.json`（实验前后 mtime 不变）。

- `claude mcp add --scope project hello-ts -- node <abs>/server.ts` → `Added stdio MCP server hello-ts with command: … to project config`，写出 `.mcp.json`：

  ```json
  { "mcpServers": { "hello-ts": { "type": "stdio", "command": "node", "args": ["<abs>/server.ts"], "env": {} } } }
  ```

- `--transport http my-remote <url> --header "Authorization: Bearer \${MY_TOKEN}"` → `"type": "http"`、`"url"`、`"headers": {"Authorization": "Bearer ${MY_TOKEN}"}`；命令行回显里 header 值显示为 `[REDACTED]`。
- `-e KEY=VAL` 后面**紧跟**服务器名会失败：`Invalid environment variable format: hello-env, environment variables should be added as: -e KEY1=value1 -e KEY2=value2`（退出码 1）。`-e DEMO_KEY=placeholder --scope project hello-env -- …` 正常，写入 `"env": {"DEMO_KEY": "placeholder"}`。
- 项目作用域的 Server 在 `claude mcp get` / `list` 里显示 `⏸ Pending approval (run \`claude\` to approve)`，不会连接。
- local 作用域会做健康检查：`hello-ts` → `✔ Connected`（约 1 秒）；命令不存在 → `✘ Failed to connect`，`Issue: ENOENT: Executable not found in $PATH: "no-such-command-xyz"`；`needs-env.ts`（启动即退出）→ `✘ Failed to connect`，`Issue: CONNECTION_CLOSED: Connection closed`。
- `claude mcp list` 对引用了未设置变量的 header 给出诊断：`[Warning] [my-remote] mcpServers.my-remote: Missing environment variables: MY_TOKEN`。
- `${VAR}` 展开（`-e 'DEMO_API_KEY=${DEMO_API_KEY}' --scope local env-check -- node env-check.ts`）：配置里存的是字面量 `${DEMO_API_KEY}`；`DEMO_API_KEY=abc123 claude mcp get env-check` → `✔ Connected`；不设置时 → `✘ Failed to connect`，日志里 Server 的 stderr 显示收到的是未展开的 `${DEMO_API_KEY}` 字符串（与官方文档“未设置且无默认值时保留 `${VAR}` 原文”一致）。
- Claude Code 这次协商出的版本：日志里 `"protocolEra":"modern","negotiatedProtocolVersion":"2026-07-28"`。

## 实验 D2：Claude Code 的 MCP 日志位置（E3，Linux arm64）

- 每次连接一个文件：`~/.cache/claude-cli-nodejs/<项目路径，/ 换成 ->/mcp-logs-<server 名>/<时间戳>.jsonl`。设置了 `CLAUDE_CONFIG_DIR` 也仍写在这里。
- 内容是 JSON Lines，含 `Starting connection with timeout of 30000ms`、`Successfully connected (transport: stdio) in 311ms`、能力与协商版本、以及 Server 的 stderr，例如 `{"error":"Server stderr: needs-env: DEMO_API_KEY is not set\n", …}` 和 `Connection failed after 401ms … (CONNECTION_CLOSED): Connection closed`。
- 只在 Linux 上看过；macOS、Windows 的位置未核实，页面不写。

## 实验 D3：stdout 被污染时各客户端的表现（E2，arm64）

| Server | TS 客户端 v2 2.4.0 | TS 客户端 v1 1.32.2 | Python 客户端 `mcp` 2.3.0 | Inspector 2.12.0 CLI | Claude Code 2.1.312 `mcp get` |
|---|---|---|---|---|---|
| `banner.ts` | 正常连接、调用成功，无报错 | `onerror: Unexpected token 'h', "hello-bann"... is not valid JSON`，之后调用成功 | stderr 打出 `ValidationError: 1 validation error for union[JSONRPCRequest,JSONRPCNotification,JSONRPCResponse,JSONRPCError]`，之后调用成功 | `tools/list` 正常 | `✔ Connected` |
| `stdout-in-tool.ts` | 调用成功 | `onerror: Unexpected token 'd', "debug: add(2, 3)" is not valid JSON`，调用成功 | — | — | — |
| `partial-write.ts`（无换行） | 连接、列工具正常；`tools/call` → `SdkError REQUEST_TIMEOUT: Request timed out`（10 秒超时） | — | `TimeoutError` | — | — |
| `json-noise.ts` | `onerror` 报 zod `invalid_union`，连接继续 | `onerror` | — | — | — |
| `print_banner.py`（Python Server） | 调用成功，结果 `5.0` | — | — | — | — |

结论：**整行的非 JSON 输出**，这几个客户端都会跳过（v1 和 Python 会报一条错误日志）；**不带换行的输出**会粘到下一条 JSON-RPC 消息前面，把那条消息毁掉，表现为请求超时。官方文档仍要求 stdio Server 不往 stdout 写日志。页面按“整行通常被跳过但会留下错误日志，半行会导致超时”来写，不写“任何 stdout 输出都会断开连接”。

## 实验 D4：环境变量与 PATH（E2，arm64）

- 交互 shell：`which node` → `~/.nvm/versions/node/v24.21.0/bin/node`。
- `env -i /bin/sh -c 'echo $PATH; command -v node'` → `PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`，`/usr/bin/node`（v20.19.2）。也就是说，环境被清空后，同一个 `node` 命令解析到了另一个版本。
- `env -i npx --version` → `9.2.0`（系统 npm），交互 shell 里是 nvm 的 npx。
- Inspector CLI 启动 `needs-env.ts`：先把 Server 的 stderr（`needs-env: DEMO_API_KEY is not set`）打到终端，再输出 `{"error":{"code":"error","message":"Version negotiation probe failed: Connection closed during the version negotiation probe",…}}`，退出码 1。

## 实验 D5：Codex 0.164.0 的环境变量转发与配置（E3，arm64）

- `CODEX_HOME=<临时目录>`，`config.toml` 写 `env_vars = ["DEMO_API_KEY"]`：`codex mcp get env-check` 显示 `env: DEMO_API_KEY=*****`；HTTP 项 `bearer_token_env_var = "MCP_TOKEN"` 在 `codex mcp list` 里显示 `Bearer Token Env Var MCP_TOKEN`、`Auth Bearer token`。
- 用用户自己的登录、只通过 `-c` 注入 Server（不改 `~/.codex/config.toml`），shell 里 `DEMO_API_KEY=abc123`：
  - 加 `env_vars=["DEMO_API_KEY"]`：输出 `mcp: env-check/add started`、`mcp: env-check/add (completed)`，回答 `5`。
  - 不加 `env_vars`：Server 没有起来（`env-check.ts` 收不到变量就退出），模型说看不到 `env-check` 工具；`codex exec` 的输出里没有任何 MCP 启动失败的提示。
  - 结论：Codex 默认不会把 shell 里的任意变量传给 stdio Server，要么写进 `env`，要么列进 `env_vars`。
- 空的临时 `CODEX_HOME` 运行一次 `codex exec` 后，目录里出现 `logs_2.sqlite` 等文件，没有 `codex-tui.log`，与官方文档“诊断默认写入本地存储，纯文本 `codex-tui.log` 需要用 `-c log_dir=…` 打开”一致。
- 官方文档（developers.openai.com/codex/mcp，2026-10-29）：`startup_timeout_sec` 默认 `10`，`tool_timeout_sec` 默认 `60`，另有 `env_vars`、`cwd`、`enabled`、`required`、`enabled_tools`、`disabled_tools`、`http_headers`、`env_http_headers`。

## 实验 D6：配置生成器的输出实测（E3，arm64）

生成器：`sites/mcpdev-org/src/lib/config-gen.ts`，金样测试 `tests/mcpdev-org/config/*.json`（18 条），`tsx scripts/checks/mcp-config.ts` 校验。

- Claude Code 2.1.312（`CLAUDE_CONFIG_DIR` 指向临时目录）：依次执行生成的三条命令（stdio 无变量、stdio 带 `-e 'DEMO_API_KEY=${DEMO_API_KEY}'`、HTTP 带 `--header 'Authorization: Bearer ${MCP_TOKEN}'`），CLI 写出的 `.mcp.json` 与生成的 JSON 片段**完全一致**。在临时配置目录的 `settings.json` 里写 `enabledMcpjsonServers` 批准后：`hello-ts` → `✔ Connected`；`DEMO_API_KEY=abc123` 时 `env-check` → `✔ Connected`。
- Codex 0.164.0（临时 `CODEX_HOME`）：执行生成的 `codex mcp add hello-ts -- node …` 和 `codex mcp add my-remote --url … --bearer-token-env-var MCP_TOKEN`，写出的 `config.toml` 用 `tomllib` 解析后与生成的 TOML 片段相同；把三段生成的 TOML（含 `env_vars`）直接写成 `config.toml`，`codex mcp list` 正常列出，`env: DEMO_API_KEY=*****`、`Auth Bearer token`。`env_vars` 的端到端调用见 D5。
- Windows 输出（`cmd /c`、单引号 TOML 路径、PowerShell 引号）只有金样测试，没有在 Windows 上运行过。

## 一手来源（只读，未实测）

- Cursor（cursor.com/docs/context/mcp）：`.cursor/mcp.json`（项目）与 `~/.cursor/mcp.json`（全局）；根键 `mcpServers`；stdio 用 `command`/`args`/`env`/`envFile`；远程用 `url`/`headers`；变量 `${env:NAME}`、`${userHome}`、`${workspaceFolder}`；日志在 Output 面板选 “MCP Logs”；默认调用工具前要批准。
- Cherry Studio 文档（docs.cherryai.com.cn）：路径【设置】→【MCP】→【MCP 服务器】→【添加】；【设置】→【环境依赖】管理内置的 uv、Bun。
- Cherry Studio 源码（CherryHQ/cherry-studio，main 分支 `bf8a49e9ec`，最新发布 v2.1.8）：
  - JSON 导入接受 `mcpServers`，字段 `type`、`command`、`args`、`env`、`url` 或 `baseUrl`、`headers`；`url` 存为 `baseUrl`。
  - `type` 含 `http` 的一律视为 `streamableHttp`；**不写 `type` 时，URL 以 `/mcp` 结尾才算 `streamableHttp`，否则当作 `sse`**。
  - `npx` / `uvx` / `uv` 先在登录 shell 的环境里找，找不到就用内置的 bun（`bun x`）/ uv。
- Claude Desktop（modelcontextprotocol.io/docs/tools/debugging）：日志 macOS `~/Library/Logs/Claude`，Windows `%APPDATA%\Claude\logs`，文件名 `mcp*.log`。
- Claude Code（code.claude.com/docs/en/mcp）：作用域 local（默认，`~/.claude.json`）、project（`.mcp.json`）、user（`~/.claude.json`）；`${VAR}` 与 `${VAR:-default}`；`MCP_TIMEOUT`；`MAX_MCP_OUTPUT_TOKENS`；`claude mcp reset-project-choices`；当前文档没有 Windows `cmd /c` 的说明。
