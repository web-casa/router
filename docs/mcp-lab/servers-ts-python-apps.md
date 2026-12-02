# MCP Lab：TS / Python Server 与 MCP Apps（Fork B）

用途：`server/ts/*`、`server/python/*`、`apps/*` 页面的 E2 证据。环境同 `docs/mcp-lab.md`（本机 OrbStack Linux，**arm64**，Node v24.21.0，Python 3.13.5 + uv）。日期 2026-10-29。端口只用 8200–8299。

## 实验 B1：TS SDK v2 的 Streamable HTTP（E2）

示例：`examples/mcp/ts/http-server`（`@modelcontextprotocol/server` 2.4.0、`@modelcontextprotocol/node` 2.1.2、zod 4.6.7）。写法：`createMcpHandler(factory)` + `toNodeHandler()` + `localhostHostValidation()` / `localhostOriginValidation()`，`node:http` 监听 127.0.0.1。来源：`@modelcontextprotocol/node` README、`createMcpHandler` 类型注释、官方 Serving 指南（https://ts.sdk.modelcontextprotocol.io/v2/serving/http）。

- harness（`url` 模式，`PORT=8202`）：legacy 2025-11-25、auto 2026-07-28、pinned 2026-07-28，`add(2,3)` 都返回 `{"sum":5}`。
- curl `server/discover`（带 `MCP-Protocol-Version: 2026-07-28`、`Mcp-Method`）：`{"supportedVersions":["2026-07-28"],"capabilities":{"tools":{"listChanged":true}},"resultType":"complete","ttlMs":0,"cacheScope":"private",…}`。
- curl `tools/call`（带 `Mcp-Name: add`）：`structuredContent {"sum":5}`。
- 不带任何新协议头、不做 `initialize`，直接 POST `tools/list`：按 2025 无状态方式处理，返回工具列表（SSE 格式 `event: message`）。这是 `createMcpHandler` 默认 `legacy: 'stateless'` 的行为。
- 带 `MCP-Protocol-Version: 2026-07-28` 但缺 `Mcp-Method` 头：`{"code":-32020,"message":"Bad Request: the request headers and body disagree: the body names method tools/list but the required Mcp-Method header is absent",…}`。
- `GET /mcp`：`405 Method Not Allowed`，`allow: POST`，正文 `{"jsonrpc":"2.0","error":{"code":-32000,"message":"Method not allowed."},"id":null}`。
- `Host: evil.example`：`403`，`{"jsonrpc":"2.0","error":{"code":-32000,"message":"Invalid Host: evil.example"},"id":null}`；`Origin: https://evil.example`：`403`，`Invalid Origin: evil.example`。
- 其他路径（`/other`）：示例代码返回 404。

## 实验 B2：TS 资源与提示模板（E2）

示例：`examples/mcp/ts/notes-server`（stdio）。`registerResource`（静态 URI `notes://index`；`ResourceTemplate('notes://{id}', { list })`）、`registerPrompt`（`argsSchema: z.object(...)`）、`registerTool('search_notes')`。

- Inspector 2.12.0 CLI `--protocol-era auto`：`resources/list` 列出 `notes://index`、`notes://welcome`、`notes://release`（模板的 `list` 回调展开）；`resources/templates/list` 返回 `uriTemplate: "notes://{id}"`；`resources/read` 结果带 `ttlMs: 0`、`cacheScope: "private"`；`prompts/list` 显示参数 `id`（`required: true`，description 来自 zod `.describe()`）；`prompts/get … --prompt-args id=release` 返回 `resource` 与 `text` 两条 user 消息。
- 读取不存在的 `notes://missing`：抛 `ResourceNotFoundError(uri.href)` 后，用 `@modelcontextprotocol/client@2.4.0` 在 legacy（2025-11-25）和 auto（2026-07-28）两种方式下都收到 `ResourceNotFoundError`，`code -32602`，`data {"uri":"notes://missing"}`，`message "Resource not found: notes://missing"`。类型注释写明 SDK 不再发出 -32002。
- 抛普通 `Error` 时 Inspector CLI 输出 `{"error":{"code":"error","message":"No note called missing"}}`，退出码 1。
- harness `call: search_notes {query:"tag"}`：三种方式都返回 `{"ids":["release"]}`。

## 实验 B3：Python SDK 2.3.0（E2）

- `examples/mcp/python/hello-server`（stdio，`from mcp.server import MCPServer`）：harness 三种方式通过（`py-stdio`）。
- `examples/mcp/python/http-server`（`mcp==2.3.0`、`uvicorn==0.40.0`，starlette 1.10.0 随依赖安装）：
  - `server.py`：`mcp.run(transport="streamable-http", host="127.0.0.1", port=…, stateless_http=True)`，harness `url` 三种方式通过。
  - `app.py`：`Mount("/", app=mcp.streamable_http_app(stateless_http=True))`，宿主 Starlette 的 lifespan 里 `async with mcp.session_manager.run()`，`uvicorn app:app` 运行，harness 三种方式通过；`/health` 返回 ok。
  - 去掉 lifespan：POST 返回 `500 Internal Server Error`，服务端日志 `RuntimeError: Task group is not initialized. Make sure to use run().`
  - 绑定 127.0.0.1 时，`Host: evil.example` → `421 Misdirected Request`，正文 `Invalid Host header`。
  - 绑定 0.0.0.0 时，同样的 `Host: evil.example` 请求返回 200（Host 检查未开启）。与迁移指南一致：只在 host 为 `127.0.0.1`、`localhost`、`::1` 时自动开启。
  - 无状态模式下 `GET /mcp` 返回 200 并保持一个 `text/event-stream` 连接（与 TS SDK 的 405 不同），页面不据此下结论。

## 实验 B4：Python 1.x → 2.x 迁移（E2）

scratch 下两个 venv：`mcp==1.30.0` 与 `mcp==2.3.0`（Python 3.13）。v1 代码：`from mcp.server.fastmcp import FastMCP, Context`，`FastMCP("demo", host=…, port=…, stateless_http=True, json_response=True)`，`ctx.info(...)`，`mcp.run(transport="streamable-http")`。

- 1.30.0 下正常，`initialize` 返回 `serverInfo {"name":"demo","version":"1.30.0"}`（未设 version 时报告包版本）。
- 原样在 2.3.0 下运行：`ModuleNotFoundError: No module named 'mcp.server.fastmcp'. This is mcp 2.x, where FastMCP was renamed to MCPServer (from mcp.server.mcpserver import MCPServer) and other APIs changed; see the migration guide at https://py.sdk.modelcontextprotocol.io/v2/migration/#fastmcp-renamed-to-mcpserver or pin 'mcp<2' to keep running v1 code.`（2.3.0 中 `mcp/server/fastmcp.py` 是专门抛这个错误的占位模块）
- 只改导入（`MCPServer as FastMCP`），构造参数不变：`TypeError: MCPServer.__init__() got an unexpected keyword argument 'host'`。
- `MCPServer('d').settings.port = 9000`：`ValueError: "Settings" object has no field "port"`。
- 默认名称：v1 `FastMCP().name == 'FastMCP'`，v2 `MCPServer().name == 'mcp-server'`。
- 改成 `MCPServer("demo")` + `mcp.run(transport="streamable-http", host=…, port=…, stateless_http=True, json_response=True)`：legacy `initialize` 返回 `protocolVersion 2025-11-25`，`serverInfo.version ""`；2026-07-28 `tools/call` 正常。
- `ctx.info(...)` 在 2.3.0 仍可用，但发出 `MCPDeprecationWarning: The logging capability is deprecated as of 2026-07-28 (SEP-2577).`
- 返回类型标为 `dict` 时结果只有 `content` 文本（`{"sum": 5.0}`），没有 `structuredContent`；示例里用 `TypedDict` 才有结构化结果。
- 其余改名（`ctx.fastmcp`→`ctx.mcp_server`、`McpError`→`MCPError`、snake_case 属性、`mount_path` 删除等）来自官方迁移指南 https://py.sdk.modelcontextprotocol.io/v2/migration/ ，未逐条实测，页面注明。

## 实验 B5：MCP Apps（E2）

- 规范：ext-apps 仓库 `specification/2026-01-26/apps.mdx`（稳定版），下载于 2026-10-29，sha256 `ee452a7d1b9b7fb900acfeb4d6932d3963375b0f3f37d196a4b93eb80312af0e`。MIME 类型写死为 **`text/html;profile=mcp-app`**（"`mimeType` MUST be `text/html;profile=mcp-app`"），全文没有 `text/html+mcp`。`@modelcontextprotocol/ext-apps` 2.0.4 的 `RESOURCE_MIME_TYPE` 常量也是 `"text/html;profile=mcp-app"`。扩展 ID `io.modelcontextprotocol/ui`。
- 示例：`examples/mcp/apps/dice-app`（ext-apps 2.0.4、server 2.4.0、node 2.1.2、zod 4.6.7；vite 6.4.5 + vite-plugin-singlefile 2.3.4 打包 View，`dist/mcp-app.html` 238.55 kB）。`registerAppTool` + `registerAppResource`。
- `tools/list` 中工具 `_meta` 同时有 `ui.resourceUri` 和已弃用的 `ui/resourceUri`（`registerAppTool` 自动补上，兼容旧宿主）。
- Inspector `--method tools/call --tool-name roll_dice --app-info`：`{"hasApp":true,"toolName":"roll_dice","resourceUri":"ui://dice/mcp-app.html","resourceMimeType":"text/html;profile=mcp-app"}`。
- harness（`url`，`call roll_dice {sides:6}`，期望 `{sides:6}`）：三种方式通过。
- basic-host（ext-apps 仓库 commit `07cda2513b0b691ac261ac69c856062c9afb2824`，`npm install` + `npm run build`，`bun serve.ts`，`HOST_PORT=8280 SANDBOX_PORT=8281 SERVERS='["http://localhost:8230/mcp"]'`）：
  - 第一次连接失败：浏览器报 `Access to fetch at 'http://localhost:8230/mcp' from origin 'http://localhost:8280' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource.`，页面显示 `ERROR: Failed to connect to any servers (1 attempted)`。basic-host 在浏览器里直接连 Server，所以 Server 必须处理 CORS 预检。示例加上对 localhost Origin 的 CORS 后连接成功（`Connected via Streamable HTTP transport`）。
  - basic-host 前端代码把沙箱地址写死为 `http://localhost:8081/sandbox.html`（`src/implementation.ts`），`SANDBOX_PORT` 只改服务端口。为留在本 fork 端口段，scratch 里把它改成 8281 重新构建；按官方默认端口 8080/8081 使用时不需要改。
  - Playwright（chromium）点 Call Tool：外层 iframe `http://localhost:8281/sandbox.html`，内层 `about:blank`（srcdoc），View 显示 `Rolled a 6-sided die: 3`；点 View 里的 Roll again（`app.callServerTool`）后变为 5。截图 `sites/mcpdev-org/src/assets/lab/apps-dice-basic-host.webp`。
- Claude `ui.domain` 计算：`node -e` 计算 `https://example.com/mcp` 得 `c3d80a4ed901ee05b21755a88273b4a4.claudemcpcontent.com`，与 Claude 文档一致；带尾斜杠的 URL 得到不同值 `3738517512411cede5846dedc2148040…`。
- 真实宿主（Claude、ChatGPT、VS Code）未实测，`apps/hosts` 页只写一手文档内容。

## 实验 B6：Python 返回类型与结构化结果（E2）

2.3.0 下用 `mcp.list_tools()` / `mcp.call_tool()` 直接检查：返回类型为 Pydantic 模型、dataclass 时，工具有 output schema，`structured_content` 为 `{'sum': 5.0}`；`-> dict` 没有 output schema，`structured_content` 为 `None`。工具描述取自 docstring。`uv init --bare` + `uv add mcp==2.3.0` 生成的 pyproject `requires-python = ">=3.13"`（取当前解释器）；`uv run server.py` 与 `uv --directory <绝对路径> run server.py` 都能被 Inspector CLI 启动。`mcp.run("streamable-http")` 启动日志含 `Uvicorn running on http://127.0.0.1:<port> (Press CTRL+C to quit)`。
