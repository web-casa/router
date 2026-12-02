# MCP 开发与调试文档站方案 v1.0

> 状态：8 项方向已确认；已按 Codex 审查（2026-10-29）修正。核验日 **2026-10-29**。
> 基线：复用本仓库 Astro 7 + Starlight 0.42、pnpm workspace、`@fleet/docs-kit`、Pagefind、Cloudflare Pages、E1/E2/E3 证据分级。
> 站名 **MCPDev**，域名 **mcpdev.org**，站群 id `mcpdev-org`。
> 上一版：v0.2（调研 + 8 项选择）。本版的变化见 §9。

---

## 0. 决策

### 0.1 八项选择

| # | 问题 | 选择 | 落地方式（本版） |
|---|---|---|---|
| 1 | 内容形态 | 原创讲解 + 规范导读 | 不逐页翻译官方文档；规范页写“人话解释 + 官方原文链接”；引用按 CC-BY-4.0 署名 |
| 2 | 语言 | 中英双语，英文为源 | `en` 为唯一翻译源，`zh` 成对发布；**中文页从第一页起带 `sourceHash`**（不进 `hashExempt`） |
| 3 | SDK | TS + Python + Java + Go | 四种都做，**分两期**：MVP 中 TS、Python 做深，Java、Go 先各做 2 个主题（第一个 Server、接入客户端）；Java 线以 Spring AI 为主、官方 Java SDK 为辅 |
| 4 | 版本 | 2026-07-28 为主 + 迁移专区 | 正文只讲新写法；旧写法只出现在 `/migrate/` 和“旧教程提示框” |
| 5 | 首发支柱 | 全部 + 错误大全 | 八个区都在 MVP 有内容，但深度不同（§4）；错误大全覆盖 Claude Code、Codex、WorkBuddy、Qoder、千问/百炼等 |
| 6 | 工具 | 症状查询器、配置生成器、版本差异对照 | 三个都上 MVP，但限定范围：查询器 30 条起；生成器先 4 个客户端；差异对照先做 2025-11-25 ↔ 2026-07-28 一对 |
| 7 | 域名 | mcpdev.org | 2026-10-29 查询 NS 与 RDAP 都没有记录，**这只说明查不到，不等于可注册**，要在注册商确认可注册和价格。域名绑定前只部署到 pages.dev，并且整站 `noindex` |
| 8 | 实验机 | 先开发，需要时再关 VM | Phase 0 不依赖 PVE：示例先在本机容器里跑（arm64），x86_64 和 Windows 客户端实测排在后面，需要时由你腾出内存 |

### 0.2 ADR

| ID | 决策 | 选择 |
|---|---|---|
| ADR-030 | 站点 | 单独一个站 `mcpdev-org`，Starlight，复用 docs-kit；**不复制** Windows 站的产品切换器、厂商卡片、Tweak Ledger 等专属组件 |
| ADR-031 | 语言与 hash | `en` 源、`zh` 译；中文页强制带 `sourceHash`；易变的版本号不写在正文和 frontmatter 里，统一放在版本矩阵数据文件中（§3.3），避免一改版本号就让所有中文页过期 |
| ADR-032 | URL | `/en/…`、`/zh/…`，slug 一律用英文；`/zh-hans/*` 301 到 `/zh/*`；根路径 `/` 按 Accept-Language 302（`zh*` 到 `/zh/`，其余到 `/en/`），`x-default` 指向 `/en/` |
| ADR-033 | 规范版本 | 正文绑定 2026-07-28；规范导读按版本分目录 `/spec/2026-07-28/…`；规范换代时旧页加归档横幅，不删除 |
| ADR-034 | 示例代码 | `examples/mcp/<lang>/<name>/` 可运行工程，锁定精确版本和锁文件；页面只用 `<Code>` 引用文件，不手抄 |
| ADR-035 | 证据 | E1 文档整理；E2 固定配方复现，**容器、CI 或 VM 都算**，但要写明架构（arm64/x86_64）；E3 真实客户端实测并附截图 |
| ADR-036 | 错误大全 | 每条错误是一篇短页（`pageType: error`），frontmatter 带匹配规则；查询器的索引在构建时从这些页面生成 |
| ADR-037 | 工具 | 三个工具都是纯前端，数据在构建时生成；不调用远程接口，不收集也不存储任何输入 |
| ADR-038 | 合规 | 仓库加 `NOTICE`，页面来源区支持 license、作者、访问日期和“已改写”标记；全站页脚写明非官方、与 MCP 项目及各客户端厂商无隶属关系；不使用官方 logo |
| ADR-039 | 部署 | 新 Pages 项目 `mcpdev-org`（名字是否可用要先确认）；沿用 Wrangler OAuth 本地部署；域名绑定前 `noindex` |
| ADR-040 | 版本 | 不按规范版本复制整站：文章 URL 不带版本、内容永远对应 `data/spec.json` 的 `current`（即 latest）；只有规范导读按版本分（`/spec/<version>/`，`/spec/latest/` 302 到当前版本）；落后于当前版本的页面自动显示提示并进入升级清单。见 §3.9 |

---

## 1. 一句话定位

**讲清楚、跑得通、查得到的 MCP 中文开发手册**。读者是不读英文官方文档的中国开发者；内容讲 MCP Server、MCP Apps 的开发、调试、部署和版本迁移。每页标规范版本，代码来自可运行的示例工程。

英文为源和“中文手册”之间有张力，处理办法：选题、需求研究、术语都从中文读者出发，英文稿写得直白，便于翻译；中文版是主产品，每页中文译稿都要人工通读后才发布，不只是抽检。

不跟官方文档比全，比三件事：

1. **版本准确**：2026-07-28 去掉了会话和 `initialize` 握手，而中文网上不少教程还停在 SSE + `initialize` 写法。每页绑定规范版本，旧写法单列迁移页。
2. **调试路径**：从报错文字倒推原因。
3. **国内生态**：Trae、Cherry Studio、WorkBuddy、Qoder、百炼/函数计算、Spring AI 等客户端和平台的接入与报错。

---

## 2. 调研结论

> 事实分两类：**已核实**（看过官方一手来源）和**待核实**（只有第三方来源，或来源之间互相矛盾）。待核实的事实在 Phase 0 实测或找到一手来源之前，不能写进正文。

### 2.1 协议（已核实：官方 changelog）

| 事实 | 内容 |
|---|---|
| 当前规范 | **2026-07-28**，上一版 2025-11-25 |
| 无状态 | 删除 `initialize`/`notifications/initialized`；每个请求在 `_meta` 里带 `io.modelcontextprotocol/protocolVersion` 和 `clientCapabilities`；新增服务端必须实现的 `server/discover`（SEP-2575） |
| 无会话 | Streamable HTTP 删除 `Mcp-Session-Id`；需要跨调用的状态由服务端签发 handle，作为普通工具参数传递（SEP-2567） |
| 订阅 | HTTP GET 端点和 `resources/subscribe` 被 `subscriptions/listen` 取代（单条长期 POST 响应流） |
| MRTR | 服务端不再主动发 `sampling/createMessage`、`elicitation/create`、`roots/list`；改为返回 `resultType: "input_required"`，客户端带 `inputResponses` 重试原请求（SEP-2322） |
| 删除 | `ping`、`logging/setLevel`、`notifications/roots/list_changed`、SSE 断点续传（`Last-Event-ID`） |
| 弃用（仍可用，至少 12 个月后才移除） | Roots、Sampling、Logging；HTTP+SSE 传输；OAuth 动态客户端注册（改用 Client ID Metadata Documents） |
| 其他 | Streamable HTTP POST 必带 `Mcp-Method`/`Mcp-Name` 头；列表类结果必带 `ttlMs`/`cacheScope`；schema 放开到 JSON Schema 2020-12；资源不存在的错误码改为 `-32602`；-32020～-32099 保留给规范 |
| Tasks | 移出核心，成为官方扩展 `io.modelcontextprotocol/tasks` |
| 官方文档 | 按协议版本分版；2026-10-29 的 llms.txt 约 360 个条目，没有非英文版本 |
| 许可证 | 规范与代码 Apache-2.0（从 MIT 迁移中，未同意改许可的旧贡献仍是 MIT）；**文档（不含规范）CC-BY-4.0** |

“删除”和“弃用”是两回事，正文必须分开写：Sampling 和 Logging 是**弃用**，还能用；`ping` 和 `logging/setLevel` 是**删除**。

### 2.2 MCP Apps

| 事实 | 内容 | 状态 |
|---|---|---|
| 规范 | 官方扩展，稳定版 2026-01-26，另有 draft | 已核实（ext-apps 仓库） |
| 扩展 ID | `io.modelcontextprotocol/ui` | 已核实 |
| 机制 | `ui://` 资源；工具 `_meta.ui.resourceUri` 指向它；宿主在沙箱 iframe 中渲染，通过 postMessage 通信 | 已核实 |
| SDK | `@modelcontextprotocol/ext-apps`，子路径 `/react`、`/app-bridge`、`/server`；配套 TS SDK `^2.0.0`；Node 20+ | 已核实（README） |
| 参考宿主 | 仓库内 `basic-host` | 已核实 |
| 宿主支持 | README 列出 ChatGPT、Claude、VS Code、Goose、Postman、MCPJam、mcp-use Inspector、Alpic | 已核实（名单）；各宿主的限制（Claude 要 `ui.domain`、VS Code 需实验开关）**待核实** |
| MIME 类型 | `text/html+mcp` 与 `text/html;profile=mcp-app` 两种说法 | **待核实**，以稳定版规范原文为准 |

### 2.3 SDK 与工具（2026-10-29 已核实，见 `docs/mcp-lab.md`）

| 项 | 版本 | 结论 |
|---|---|---|
| TS SDK v2 | `@modelcontextprotocol/server` / `client` 2.4.0（稳定版）；`node` 2.1.2；`express` 2.0.2 | README 称 v2 为稳定线、实现 2026-07-28；`engines.node >=20`。**客户端 `versionNegotiation` 默认 `'legacy'`**，不设置就走 2025-11-25 握手 |
| TS SDK v1 | `@modelcontextprotocol/sdk` 1.32.2 | 仍在发布；v1 客户端能连 v2 Server |
| Python SDK | PyPI `mcp` 2.3.0（1.x 最新 1.30.0） | 2.x 把 `FastMCP` 改名 `MCPServer`；新旧协议都支持；`mcp.run("sse")` 仍可用 |
| Java | `io.modelcontextprotocol.sdk:mcp` 2.1.0 | **只到 2025-11-25**；pin 2026-07-28 失败，auto 回退 |
| Spring AI | `spring-ai-starter-mcp-server-webmvc` 2.0.2 | 版本已核实，未实测 |
| Go | `github.com/modelcontextprotocol/go-sdk` v1.8.0 | 支持 2026-07-28；要求 Go 1.25 |
| Inspector | `@modelcontextprotocol/inspector` 2.12.0 | `--web`/`--cli`/`--tui`；`engines.node >=22.19.0`；临时运行默认 `--protocol-era legacy`；端口 6274/6275/6278 |
| ext-apps | `@modelcontextprotocol/ext-apps` 2.0.4 | 版本已核实，未实测 |
| 同名工具 | MCPJam Inspector、mcp-use Inspector 与官方 Inspector 无关 | 已核实 |

Node 版本统一：TS SDK 要 20+，Inspector 要 22.19+，本仓库 `engines` 是 `>=22.22.0`，示例与实验环境统一用 **Node 22.22+**。

具体版本号只写在 `sites/mcpdev-org/src/data/stacks.json`，正文用 `<Version>` 组件引用。实验在本机 arm64（Node 24.21）完成，x86_64 与 Windows 待 PVE 腾出内存后补测。

### 2.4 客户端（全部待实测）

| 客户端 | 第三方/官方资料要点 | 来源质量 |
|---|---|---|
| Claude Desktop / Code | Windows 日志 `%APPDATA%\Claude\logs\mcp*.log`；Windows 上 `npx` 是批处理脚本，直接 spawn 会 `ENOENT`，需要 `cmd /c` 或写 `npx.cmd` 全路径 | 多个第三方一致 |
| Codex | `~/.codex/config.toml` 的 `[mcp_servers.*]`；默认启动超时约 10 秒（键名 `startup_timeout_sec` 与旧的 `startup_timeout_ms` 两种说法）；TOML 双引号里的 Windows 路径没转义会让整个文件解析失败；未受信任的项目目录不加载项目级配置 | 第三方 + GitHub issue；键名待核实 |
| Cursor、VS Code | 有官方文档 | Phase 0 读一手文档 |
| Trae | 支持 stdio / Streamable HTTP / SSE | 只有第三方 |
| Cherry Studio | stdio / SSE / Streamable HTTP；HTTP 服务配置用 `baseUrl` | 官方文档 + 第三方；“1.6.0 之前 OAuth 有漏洞”**无一手来源，不写** |
| WorkBuddy | 设置 → MCP，或 Connectors → Custom connector；`~/.workbuddy/mcp.json`，`url` + `headers.Authorization` | 官方页 + 合作方文档 |
| Qoder / QoderWork | QoderWork 官方：Settings → MCP Servers，粘贴 JSON；Qoder IDE 的配置文件名有两种说法 | QoderWork 有官方；IDE 待实测 |
| 千问 / 百炼 | 没找到千问办公类产品的 MCP 接入文档；百炼自定义 MCP 支持脚本部署（npx/uvx/http，函数计算托管）、AI 网关、OpenAPI 导入；第三方称主要支持 SSE | 百炼官方帮助文档；SSE 说法待核实 |
| 通义灵码、腾讯元器、扣子 | 没有可靠一手资料 | 不进 MVP |

### 2.5 需求信号（Google 中文补全，2026-10-29）

| 种子 | 补全（节选） | 含义 |
|---|---|---|
| `mcp server 开发` | python、java、spring ai、langchain4j、nodejs | 中文里 Java 需求明显 |
| `mcp 调试` | 调试工具、在线调试、本地调试、claude code | 调试是独立入口 |
| `mcp 报错` | codex、cherry studio、antigravity | 按客户端分的报错页 |
| `mcp sse` | sse 和 streamable http、sse vs http | 迁移页刚需 |
| `mcp inspector` | 使用、安装、cli、2.0 | Inspector 教程 |
| `mcp oauth` | 2.1、流程、cimd、discovery | 鉴权进阶 |
| `mcp python` | sdk v2、client、server | SDK 迁移 |
| `mcp apps` | 是什么、examples、demo、sdk | 入门 + 示例 |
| `mcp 部署` | 本地部署、阿里云 mcp 部署 | 国内云部署 |

补全只说明有人这样搜，不代表搜索量。Phase 0 用 DataForSEO 补搜索量和 SERP 样本，再定最终选题顺序。

### 2.6 竞品

| 类型 | 代表 | 空档 |
|---|---|---|
| 官方 | modelcontextprotocol.io | 英文；偏规范；调试和客户端内容少；没有国内客户端 |
| 中文镜像 | mcp.zhcndoc.com | 跟随上游翻译，不解释、不验证代码 |
| 中文博客 | 掘金、CSDN、阿里云开发者社区 | 很多停在 SSE/2025 写法，没有版本标注 |
| 英文教程站 | mcpcat、mcp.directory 等 | 有调试文章，英文、偏引流 |
| 调试工具 | MCPJam、mcp-use | 是工具，不是知识库 |

---

## 3. 站点设计

### 3.1 URL 与信息架构

所有路径都带语言前缀，slug 用英文，`trailingSlash: always`（docs-kit 默认）。

| 区 | URL | 内容 |
|---|---|---|
| 首页 | `/{lang}/` | 按任务分流：我要写 Server / 我要调试 / 我要接客户端 / 我要迁移 |
| 概念 | `/{lang}/learn/…` | Host / Client / Server、Tools / Resources / Prompts、传输、能力；术语表 `/{lang}/learn/glossary/` |
| Server 开发 | `/{lang}/server/{ts,python,java,go}/…` | 按语言分；跨语言的工具设计、错误处理放 `/{lang}/server/…` |
| MCP Apps | `/{lang}/apps/…` | `ui://`、App SDK、宿主通信、CSP |
| 调试 | `/{lang}/debug/…` | Inspector 2.0、日志位置、排查方法 |
| 错误大全 | `/{lang}/errors/{error-id}/` | 每条一页；列表页 `/{lang}/errors/` 内嵌症状查询器 |
| 客户端 | `/{lang}/clients/{client-id}/` | 每个客户端一页：配置文件位置、格式、Windows 注意事项、常见报错链接 |
| 部署与鉴权 | `/{lang}/deploy/…` | Docker、Workers、函数计算、反向代理、OAuth |
| 迁移 | `/{lang}/migrate/…` | 规范迁移、SSE → Streamable HTTP、TS SDK v1 → v2 |
| 规范导读 | `/{lang}/spec/2026-07-28/…` | 按方法讲人话 + 原文链接；差异对照工具 `/{lang}/spec/diff/` |
| 工具 | `/{lang}/tools/config/` | 配置生成器（另两个工具嵌在错误大全和规范区） |

`error-id` 和 `client-id` 是稳定 ID（如 `stdio-connection-closed`、`codex`），一经发布不改；要改就加 301。

### 3.2 内容 schema（`sites/mcpdev-org/src/content.config.ts`）

在 Windows 站 schema 的基础上，删掉 Windows 专属字段，增加 MCP 字段：

```yaml
title: …
description: …
pageType: concept | tutorial | troubleshoot | error | client | migration | reference
specVersion: '2026-07-28'          # 页面适用的规范版本；迁移页可写数组
stacks: [ts-server-v2, python]     # 版本矩阵里的键，不写具体版本号
clients: [codex, claude-code]      # 客户端页、错误页使用
transports: [stdio, streamable-http]
os: [windows, macos, linux]
evidenceLevel: E1 | E2 | E3
evidenceArch: arm64 | x86_64       # E2/E3 必填
lastVerifiedAt: '2026-11-05'       # 只在英文页；中文页从英文页继承，不参与 hash，见 3.3
example: ts/hello-stateless        # 对应 examples/mcp/ 下的工程
aliases: ['mcp 连接断开', '-32000']
sources:
  - label: MCP Specification 2026-07-28 — Changelog
    url: https://modelcontextprotocol.io/specification/2026-07-28/changelog
    license: CC-BY-4.0             # 可选；引用或改写官方文档时必填
    accessed: '2026-10-29'
    adapted: true                  # 有改写时为 true，页面显示“已改写”
# 只用于 pageType: error
match:
  patterns: ['MCP error -32000', 'Connection closed']
  regex: ['spawn \S+ ENOENT']
causes:
  - id: path-missing
    likelihood: high
    anchor: '#path'
sourceHash: …                      # 只在中文页
```

### 3.3 版本矩阵：让中文页不因改版本号而过期

问题：`sourceHash` 对整个文件求 hash，frontmatter 也算在内（`scripts/lib/i18n.ts:35-43`）。如果页面里写了 `@modelcontextprotocol/server@2.4.1`，每次 SDK 小版本升级，所有中文页都会过期，需要重译。

做法：

- 具体版本号只写在 `sites/mcpdev-org/src/data/stacks.json`，例如 `{"ts-server-v2": {"package": "@modelcontextprotocol/server", "version": "2.4.1", "verifiedAt": "2026-11-05"}}`。页面写 `stacks: [ts-server-v2]`，正文用 `<Version stack="ts-server-v2" />` 组件显示。
- `examples/` 升级版本后，测试通过才更新 `stacks.json`。这样页面不用改，中文页也不会过期。
- `lastVerifiedAt` 用同样的办法：改为从 `stacks.json` 和 E2/E3 记录中计算，不手写在中文页里。
- API 变了（不只是版本号变了）时，才改英文正文，让中文 hash 正常失效。

### 3.4 术语表

`docs/i18n/glossary/mcp-zh.json`，由人维护（不复用 `scripts/i18n/glossary.ts`，那个是按 LuCI `.po` 文件写的）。初稿：

| 英文 | 中文 | 说明 |
|---|---|---|
| Host | 宿主 | 运行模型的应用，如 Claude Desktop |
| Client | 客户端 | 宿主里与单个 Server 通信的连接器 |
| Server | 服务端（MCP Server 保留英文） | 标题和代码语境里用“MCP Server” |
| Tool / Resource / Prompt | 工具 / 资源 / 提示模板 | Prompt 不译成“提示词”，以免和用户输入混淆 |
| Transport | 传输方式 | stdio、Streamable HTTP 不翻 |
| Capability | 能力 | |
| Elicitation | 信息征询 | 首次出现附英文 |
| Sampling | 采样 | 首次出现注明“已弃用” |
| Roots | 根目录（Roots） | 首次出现注明“已弃用” |
| Multi Round-Trip Request (MRTR) | 多轮往返请求 | |
| Handle | 句柄 | |
| Extension | 扩展 | |
| Deprecated / Removed | 已弃用 / 已删除 | 两者必须区分 |

翻译检查加一条规则：术语表里的英文词，在中文页必须用约定译法。

### 3.5 错误大全与症状查询器

- 每条错误是一篇 `pageType: error` 短页，固定结构：现象（原文报错）→ 最可能的原因（按概率排序）→ 排查顺序 → 修复 → 适用的客户端、系统、版本 → 相关页面。
- 构建时从所有错误页的 `match` 和 `causes` 生成 `errors-index.{en,zh}.json`；查询器在浏览器里做关键字和正则匹配，返回候选错误页。不上传输入。
- 每条 `match` 规则附测试用例（`tests/mcpdev-org/errors/*.json`：一段真实报错文本 → 应命中的 error-id），防止规则互相抢匹配。
- MVP 30 条起，来源优先级：本站复现过的 > 官方 issue > 社区高频。

### 3.6 配置生成器

- 数据：`src/data/clients/{client-id}.json`，每个客户端写清楚：配置文件路径（按系统）、格式（JSON / TOML）、根键名（`mcpServers` / `mcp_servers` / `servers`）、HTTP 地址字段名（`url` / `baseUrl` / `httpUrl`）、Windows 规则（`cmd /c`、路径转义）、是否支持各种传输。
- 输入：客户端 × 系统 × 传输 × 运行时（npx / uvx / java -jar / 二进制 / 远程 URL）。输出：配置片段 + 文件路径 + 注意事项。
- 密钥只输出占位符（`${MCP_API_KEY}` 或 `<YOUR_TOKEN>`），页面上不提供密钥输入框；不发网络请求、不写 localStorage。
- 每个客户端的数据附 golden 测试（输入组合 → 期望输出）；只有实测过的客户端版本才能标“已验证”。
- MVP 四个客户端：Claude Code、Codex、Cursor、Cherry Studio。WorkBuddy、Qoder、Trae、VS Code、Claude Desktop 放 Phase 2。

### 3.7 规范差异对照

- 把官方各版本的 `schema.json` 放进仓库（`vendor/mcp-schema/{version}/schema.json`），记录来源 commit 和 SHA-256，并保留许可证声明；构建时离线 diff，不在构建时联网。
- 输出：按方法、类型、字段列出增、删、改，每项链接官方原文；中文说明人工写，存在 `src/data/spec-notes/{from}..{to}.json` 里。
- MVP 只做 2025-11-25 ↔ 2026-07-28 这一对。

### 3.8 搜索与 SEO

- Pagefind 中英分开索引；页面类型、规范版本、客户端做成过滤条件。
- 报错文本、错误码的搜索：沿用 Router 站 ADR-016 的做法，即 Pagefind extended 加一层查询扩展，`aliases` 交给查询扩展层使用，不用 `addCustomRecord` 造重复记录；错误码、带连字符的报错文本、中文分词都要专门测。
- 搜索验收：`tests/search/mcpdev-org/queries.json`，每种语言至少 40 条查询，包括报错原文、错误码、客户端名，以及负面查询（不该命中的）。
- 每页带 canonical、`hreflang`（`en`、`zh-CN`、`x-default`）、sitemap、OG 图；技术文章加 `TechArticle` 结构化数据。
- 域名绑定前整站 `noindex`，canonical 不指向还不能访问的域名。

---

### 3.9 规范版本策略（ADR-040）

官方文档按协议版本分版，因为它的主体就是规范。本站的主体是教程和排错，读者要的是“现在用当前 SDK 和客户端怎么做”；而且 TS、Python、Go 的 SDK 用同一份代码同时服务新旧两代客户端（实验 1），按版本拆页反而会把一个 Server 的两种连接方式分开。所以：

| 内容 | 是否分版本 | 做法 |
|---|---|---|
| 教程、客户端、调试、错误、部署 | 否 | URL 不带版本，内容对应当前版本；页面顶部显示 `specVersion` |
| 新旧行为差异 | 否 | 写进对比表和迁移区（`/migrate/…`） |
| 规范导读 | 是 | `/spec/<version>/`；`/spec/latest/` 由 worker 302 到当前版本（无 worker 时由 `public/<lang>/spec/latest/` 静态页兜底）；`/spec/diff/` 每出一个新版本加一组对比 |

机制（已实现）：

- `src/data/spec.json`：`current` 与已知版本列表。内容 schema 只接受列表里的版本，写错会构建失败。
- `PageTitle`：页面最新的 `specVersion` 早于 `current` 时显示“本页按旧版规范编写”，链接迁移区。
- `scripts/checks/mcp-spec-version.ts`（`check:mcp` 的一部分）：校验 `spec.json`、当前版本的导读页存在（en/zh）、worker 的 `CURRENT_SPEC` 和兜底页与 `current` 一致，并实际调用构建出的 worker 测重定向；最后打印**升级清单**（按旧版本编写的页面）。清单不算失败，例如 Spring AI 页面因为 Spring AI 只支持 2025-11-25 而留在清单上，等它支持新版本时重测。

**新规范发布时的流程：**

1. `vendor/mcp-schema/` 加入新版本 schema，`/spec/diff/` 增加“上一版 → 新版”对比；写 `/spec/<新版本>/` 导读（en + zh）。
2. 在 `spec.json` 里加入新版本并改 `current`，同时改 worker 的 `CURRENT_SPEC` 和两个兜底页（检查会提醒漏改）。此时所有旧页面自动显示提示，升级清单列出全部待办。
3. 迁移区加一篇“上一版 → 新版”迁移指南；错误大全补新版本带来的报错。
4. 按升级清单逐页实测、原地改写，`specVersion` 改成新版本；只适用于旧版本的写法移到迁移页和对比表。
5. `examples/` 升级 SDK，`pnpm test:examples` 通过后更新 `stacks.json`。

**什么时候才做整站快照：** 新版本与当前版本差别大到两边都要长期并行写完整教程，而且主流客户端长时间停在旧版本。那时再引入 Starlight 版本插件，把旧版本做成只读存档，存档页 canonical 指向最新版，不进 sitemap。之前不做：每个快照都会让 70 页 × 2 种语言翻倍，并在搜索里产生重复结果。

## 4. 范围与排期

### 4.1 计量单位

- **主题**：一个英文页加对应的中文页，算 1 个主题、2 个页面。
- **错误条目**：短页，按 0.3 个主题估工时。
- 参照：Windows 站 18 个主题 / 36 页，估了 12–14 周。

### 4.2 Phase 0（2 周）：能跑通，不依赖 PVE

| 项 | 产出 |
|---|---|
| 仓库改造 | 见 §5 清单；`pnpm check` 继续通过，新增 `pnpm check:mcp` |
| 站点骨架 | 主题、首页、八个区的落地页、页面模板、组件（EvidenceBadge、PageSources（加 license）、Version、Step） |
| 示例框架 | `examples/mcp/` 四种语言各一个 hello server，锁版本，本机容器跑通 |
| 事实核实 | §2 中所有“待核实”项：装上实际的包，记录版本和行为 |
| 术语表 | `mcp-zh.json` 初稿 |
| 样板页 | 6 个主题（12 页）：MCP 是什么、TS 第一个 Server、Inspector 2.0 入门、`-32000 Connection closed`、Codex 接入、SSE → Streamable HTTP |
| 部署 | Pages 项目建好，pages.dev 预览，`noindex` |

### 4.3 MVP（12 周）：约 26 个主题 + 30 条错误

| 区 | 主题数 | 内容 |
|---|---|---|
| 概念 | 4 | 三方关系、三种原语、传输、无状态与 MRTR |
| Server | 8 | TS 3、Python 3、Java 1（Spring AI）、Go 1 |
| MCP Apps | 2 | 第一个 App（basic-host）、在 Claude 中运行 |
| 调试 | 3 | Inspector 2.0（web/CLI）、日志位置大全、stdio 排查方法 |
| 客户端 | 4 | Claude Code、Codex、Cursor、Cherry Studio |
| 迁移 | 3 | 2025-11-25 → 2026-07-28、SSE → Streamable HTTP、TS SDK v1 → v2 |
| 部署与鉴权 | 2 | Docker + 反向代理、OAuth 2.1 入门（只讲概念与安全清单） |
| 错误大全 | 30 条（约 9 个主题工时） | 覆盖上面四个客户端 + Windows 通用问题 |
| 工具 | 3 个（范围见 §3.5–3.7） | |

合计约 35 个主题的工时，比 Windows 站多约一倍，但其中 Phase 0 已完成 6 个，错误条目也较短。12 周的前提是：每周约 3 个主题能通过中英双语审核。第 4 周做一次进度检查，如果明显跟不上，先砍 Go、MCP Apps 的第 2 个主题和部署区。

### 4.4 Phase 2（8–12 周）

Java、Go 做深；MCP Apps 多宿主兼容矩阵；客户端补 WorkBuddy、Qoder、Trae、VS Code、Claude Desktop、千问/百炼；国内云部署（函数计算）；OAuth 实操（CIMD）；规范导读全量；错误大全扩到 80 条以上。

### 4.5 实验环境

| 阶段 | 环境 | 能拿到的证据 |
|---|---|---|
| Phase 0 – MVP 前半 | 本机 Docker（arm64）：Node 24 / 22.22、Python 3.13 + uv、JDK + Maven、Go 均已就绪 | E2（arm64），写明架构 |
| MVP 后半 | PVE 上新建 `mcp-lab`（Debian 13，2 vCPU / 4GB，x86_64），需要你先关掉不用的 VM | E2（x86_64） |
| 客户端实测 | Windows VM 361（按需开机）：Claude Desktop、Cursor、Codex、Cherry Studio 等 | E3 |
| CI（可选） | GitHub Actions，跑 `examples/` 的四语言测试，含 Windows runner（测 `npx` spawn 和路径问题）。只跑测试，不涉及部署密钥 | E2 |

2026-10-29 通过 SSH 查到的 PVE 宿主（`pve`，PVE 9.2.2）数据：31GB 中已用 30GB，可用约 372MB，swap 已用 3.2GB。

---

## 5. 仓库改动清单

| # | 改动 | 原因 |
|---|---|---|
| 1 | `fleet.config.json` 增加完整的站点条目（如下），**和站点骨架在同一次提交里加** | `scripts/validate.ts:30-36` 会检查每个站点的 `package.json`、`astro.config.ts`、`content.config.ts`，只加条目不加骨架会让 `pnpm check` 失败 |
| 2 | `sites/mcpdev-org/`：从 docs-kit 起一个最小站，不整套复制 windows-homes | Windows 站的 `site.meta.ts`、Sidebar 过滤、ProductSwitcher 都是三区专用的 |
| 3 | 通用组件（EvidenceBadge、PageSources、Step）移到 `packages/docs-kit`，或者先在新站复制一份 | 避免三站各维护一份；第一步可以先复制，Phase 2 再合并 |
| 4 | `PageSources` 支持 `license`、`accessed`、`adapted` | CC-BY-4.0 署名 |
| 5 | `scripts/lib/i18n.ts`：`SITE_ID` 从写死的 `router-homes` 改为参数（`--site` 或环境变量），默认值保留 `router-homes` | 现在 i18n 脚本只能处理 Router 站 |
| 6 | 翻译目录：新站用 `content/translations/mcpdev-org/<locale>/`，Router 站保留现有路径 | 避免和 Router 站的翻译文件混在一起 |
| 7 | `scripts/checks/i18n.ts`、`translations.ts`、`search.ts` 改为按站点参数运行 | 三个检查都写死了 `sites/router-homes/dist` |
| 8 | `package.json` 增加 `build:mcp`、`dev:mcp`、`check:mcp`、`i18n:mcp`、`test:examples` | 与 Windows 站的脚本对齐 |
| 9 | `pnpm-workspace.yaml` 加 `examples/mcp/ts/*`；Python 用 `uv.lock`、Java 用 Maven Wrapper + 固定版本、Go 用 `go.mod`/`go.sum` | 四种语言的版本锁定 |
| 10 | `tests/search/mcpdev-org/`、`tests/mcpdev-org/errors/`、`tests/mcpdev-org/config-generator/` | 搜索、错误匹配、配置生成器的回归测试 |
| 11 | `vendor/mcp-schema/` + `NOTICE` | 规范 schema 离线快照与第三方许可证声明 |
| 12 | `docs/pages-deploy.md` 增加 mcpdev-org 一节；`ops/deployments.json` 记录 | 沿用 Wrangler OAuth 本地部署（不启用 GitHub Actions 部署） |

```json
{
  "id": "mcpdev-org",
  "domain": "mcpdev.org",
  "title": "MCPDev",
  "description": "MCP Server 与 MCP Apps 开发、调试、迁移的中英文档",
  "defaultLocale": "en",
  "locales": ["en", "zh"],
  "i18n": { "planned": [], "hashExempt": [] },
  "audience": "构建 MCP Server、MCP Apps 并接入各类客户端的开发者，以中文读者为主",
  "angle": "按规范版本与可运行示例验证的 MCP 开发与排错文档",
  "minPages": 12,
  "approvalMode": "solo",
  "theme": "mcp",
  "deploy": { "enabled": false, "project": "mcpdev-org", "domainStatus": "unbound" }
}
```

`deploy.enabled` 先设为 `false`：`validate.ts:37-39` 不允许 `enabled: true` 和 `unbound` 同时出现。部署到 pages.dev 后改为 `content-deployed-pages-dev`。

`theme`、`minPages`、`approvalMode` 这三个字段目前没有脚本在读，写上只是保持格式一致，不要以为它们有约束作用。

---

## 6. 内容与安全规则

- **引用官方文档**：可以改写和翻译（CC-BY-4.0），必须在来源区写明作者“Model Context Protocol contributors”、许可证、原文链接、访问日期，改写过就标“已改写”。规范原文（Apache-2.0）只做短引用加链接。
- **非官方声明**：页脚写明“MCPDev 是社区文档，与 MCP 项目及文中各客户端的厂商无隶属关系”。不使用官方 logo。
- **密钥**：示例一律从环境变量读；文档里只出现占位符；仓库启用 secret scanning；截图先打码。
- **OAuth 示例**：本地用模拟的授权服务器；讲清楚 PKCE、state、redirect URI 白名单、最小 scope；token 不进 URL、不进日志。
- **MCP Apps 示例**：不放宽 CSP；postMessage 要校验来源。
- **安全相关页**（鉴权、部署、Apps）发布前单独审一遍。
- **绝对化说法**：“官方只有一页”“中文没有官方文档”这类话，要么附日期和来源，要么不写。

---

## 7. 风险

| # | 风险 | 应对 |
|---|---|---|
| R1 | 规范和 SDK 变化快 | 版本矩阵 + `examples/` 测试：先让测试失败，再改页面；规范换代时旧页归档 |
| R2 | 做成又一个翻译镜像 | 规范区只写解释 + 链接；教程全部原创 |
| R3 | 待核实事实写进正文 | §2 分“已核实/待核实”；待核实的只能在 Phase 0 实测后写 |
| R4 | 国内客户端资料少、变化快 | 只写实测过的版本；没测过的标 E1 或不写 |
| R5 | 范围太大 | §4.3 第 4 周检查进度，事先定好先砍哪几项 |
| R6 | 改版本号导致中文页大面积过期 | §3.3 版本矩阵 |
| R7 | PVE 内存不足 | Phase 0 用本机容器；x86_64 和 Windows 实测排到后面 |
| R8 | 示例被直接拿去上生产 | §6 安全规则；示例默认最小权限，写明哪些部分不能直接上生产 |
| R9 | 域名不可注册，或 Pages 项目名被占用 | Phase 0 第一周确认；备选域名由你决定 |
| R10 | 改造 i18n/检查脚本时影响 Router 站 | 默认值保持 `router-homes`；改完后 Router 站的 `pnpm check` 结果必须不变 |

---

## 8. Phase 0 第一周任务

1. 你确认 mcpdev.org 可以注册（我这边只能确认查不到记录）。
2. `wrangler` 检查 Pages 项目名 `mcpdev-org` 是否可用。
3. 改造 `scripts/lib/i18n.ts` 和三个检查脚本，支持站点参数；Router 站 `pnpm check` 回归通过。
4. 起站点骨架 + 站点条目，同一次提交；`pnpm check:mcp` 通过。
5. `examples/mcp/` 四种语言 hello server，本机容器跑通，填 `stacks.json`。
6. 核实 §2.3 的 SDK 与 Inspector 版本，更新本方案。

进度（2026-10-29）：3–6 完成。另外完成了 6 个样板页（en + zh）：`learn/what-is-mcp`、`server/ts/first-server`、`debug/inspector`、`errors/stdio-connection-closed`、`clients/codex`、`migrate/sse-to-streamable-http`，以及 7 个栏目概览页。`pnpm check:mcp`、Router `pnpm check`、`pnpm check:windows` 都通过。1、2 仍待处理：域名注册由你确认；Pages 项目名检查需要只读 `wrangler`，创建项目属于对外操作，要先问你。

站点在 `domainStatus: unbound` 期间全站 noindex（meta + `X-Robots-Tag`），canonical 已指向 `https://mcpdev.org/`。

已收集、待写成错误页的报错（均有实测原文）：`No module named 'mcp.server.fastmcp'`、`Version negotiation failed …`、`MCP tool call requires approval, but approval policy is never`、`Bad Request: Missing session ID`、`MCP error -32001: Request timed out`（stdout 污染）、`spawn … ENOENT`。

---

## 8A. MVP 完成情况（2026-10-29）

按 §4.3 的范围一次完成，证据均在 `docs/mcp-lab.md` 与 `docs/mcp-lab/*.md`（实验 A1–A8、B1–B6、C1–C4、D1–D6、E-1–E-9）。

| 区 | 完成 | 说明 |
|---|---|---|
| 概念 | 4 主题 | what-is-mcp、primitives、transports、stateless-and-mrtr |
| Server | 8 主题 | TS 3（first-server、http-server、resources-and-prompts）、Python 3（first-server、http-server、upgrade-to-v2）、Java 1（Spring AI）、Go 1 |
| MCP Apps | 2 主题 | first-app（basic-host 实测截图）、hosts（E1，只用一手文档） |
| 调试 | 3 主题 | inspector、logs、stdio-checklist |
| 客户端 | 4 主题 | Codex（E3）、Claude Code（E3）、Cursor（E1）、Cherry Studio（E1，含源码核对） |
| 迁移 | 3 主题 | 2025-11-25 → 2026-07-28、SSE → Streamable HTTP、TS SDK v1 → v2 |
| 部署与鉴权 | 2 主题 | Docker + nginx（实测缓冲、gzip、504）、OAuth 基础 |
| 规范导读 | 2 页 | 2026-07-28 导读、规范差异对照（vendored schema，构建时离线 diff） |
| 错误大全 | 30 条 | 27 条 E2、3 条 E3（Codex）；症状查询器 + 59 条测试用例 × 2 语言 |
| 工具 | 3 个 | 症状查询器、配置生成器（4 客户端，18 条 golden 测试）、规范差异对照 |

合计 70 页 × 2 语言。检查：`pnpm check:mcp`（含术语表、规范 diff、配置生成器、错误匹配）、`pnpm test:examples`（12 个示例，stdio + Streamable HTTP，三种协商方式）、`pnpm test:search:mcp`（102 条正向 + 5 条负向查询，查询扩展沿用 ADR-016：别名整句命中时换成页面标题，去掉“vs / tutorial / overview”这类无索引词）。SEO：canonical、hreflang、OG 图（每种语言一张）、非概览页带 `TechArticle` 结构化数据；域名绑定前整站 noindex。

预览已部署到 https://mcpdev-org.pages.dev/（整站 noindex），记录与绑定域名步骤见 `docs/mcpdev-deploy.md`。

实测中改正的方案假设：

- Codex 0.164.0 实际启动超时默认 30 秒（文档写 10 秒）；Codex 不把 shell 环境变量传给 stdio Server，要写 `env` 或 `env_vars`。
- Spring AI 2.0.2 只支持 2025-11-25；它的 stdio 模式在 `STATELESS` 下静默退出。
- nginx 默认缓冲在本次测试里没有拖慢事件流，真正拖住事件的是对 `text/event-stream` 开 gzip。
- TS SDK v2 仍有 `StdioServerTransport` + `connect()`，但只走 2025-11-25；要 2026-07-28 得用 `serveStdio()` / `createMcpHandler`。

仍未完成、需要外部条件的：

1. x86_64 与 Windows 实测（PVE 内存不足，未开 VM；所有页面标注 arm64，Windows 内容标注未实测）。
2. 域名 mcpdev.org 注册与绑定；绑定后把 `fleet.config.json` 的 `domainStatus` 改为 `verified`，noindex 自动解除。
3. Phase 2 范围（§4.4）。

## 9. 本版相对 v0.2 的修改（Codex 审查后）

Codex（`codex exec`，只读模式，模型 deepseek-v4.1-flash，不能联网）读了本仓库后给出约 14 条高、12 条中、8 条低的意见。它的最终输出超过了模型的输出上限，没有写成完整报告；下表根据它的草稿整理，每条都对照仓库代码核实过。

| Codex 意见 | 处理 |
|---|---|
| 站点条目缺 `deploy` 等必填字段 | 采纳：§5 给出完整条目 |
| 只加站点条目会让 `pnpm check` 失败 | 核实成立（`validate.ts:30-36`）：条目和骨架同一次提交 |
| i18n、翻译、搜索脚本写死 `router-homes` | 核实成立：§5 第 5–7 项 |
| Windows 站中文页不带 `sourceHash`，“沿用 Windows 管线”说法不成立 | 核实成立：新站不设 `hashExempt` |
| frontmatter 与现有 schema 不匹配 | 采纳：§3.2 |
| URL 规则没写 | 采纳：ADR-032、§3.1 |
| 范围和排期不现实，建议 MVP 只做 2 种 SDK | **部分采纳**：保留你选的四种 SDK，改为分期（Java、Go 在 MVP 各 2 个主题）；MVP 从 40 个主题降到约 26 个 + 30 条错误；设第 4 周检查点 |
| 实验机不可用却要求 Phase 0 实测 | 采纳：Phase 0 改用本机容器，E2 定义允许容器和 CI |
| 四种语言的版本锁定、工作区、测试矩阵缺失 | 采纳：§5 第 9–10 项 |
| OAuth、密钥安全规则缺失 | 采纳：§6 |
| CC-BY 署名、非官方声明缺失；`PageSources` 不支持 license | 核实成立：ADR-038、§5 第 4 项 |
| 错误大全和三个工具没有数据模型；规范差异对照在构建时联网 | 采纳：§3.5–3.7，schema 改为离线快照 |
| 搜索、SEO、hreflang 缺失 | 采纳：§3.8 |
| 域名查不到不等于可注册；Pages 项目名可能被占用 | 采纳：§0.1 第 7 项、R9 |
| 事实混在一起，有待核实项；“删除”和“弃用”写混了；数字前后对不上 | 采纳：§2 分已核实/待核实，§2.1 区分删除与弃用，§4.1 定义计量单位 |
| 术语表脚本是 LuCI 专用的 | 核实成立：§3.4 单独维护 |
| `theme`、`minPages`、`approvalMode` 没有脚本在读 | 核实成立：§5 写明 |
| Cherry Studio 漏洞说法没有一手来源 | 采纳：不写 |
| PVE 内存数字和它测到的不一致 | **不采纳**：它在本机跑了 `free -m`（23GB，本机不是 PVE 宿主）；372MB 是通过 SSH 在 PVE 宿主上查到的。已在 §4.5 写明宿主名和日期 |

Codex 草稿中还提到一条，本版也采纳了：`sourceHash` 对整个文件求 hash，会让版本号的变化连带中文页过期（§3.3）。

---

## 来源

- [MCP 2026-07-28 Changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MCP 2026-07-28 发布博客](https://blog.modelcontextprotocol.io/posts/2026-07-28/)
- [MCP 官方文档索引 llms.txt](https://modelcontextprotocol.io/llms.txt)
- [MCP LICENSE](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/LICENSE)
- [ext-apps 仓库](https://github.com/modelcontextprotocol/ext-apps)
- [MCP Apps 官方博客 2026-01-26](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/)
- [MCP Apps 概览](https://modelcontextprotocol.io/extensions/apps/overview)
- [TS SDK v2 API 文档](https://ts.sdk.modelcontextprotocol.io/v2/)
- [Spring AI Stateless Streamable HTTP](https://docs.spring.io/spring-ai/reference/api/mcp/mcp-stateless-server-boot-starter-docs.html)
- [MCP 官方调试文档](https://modelcontextprotocol.io/docs/tools/debugging)
- [zhcndoc/mcp](https://github.com/zhcndoc/mcp)
- [阿里云百炼：自定义 MCP 服务](https://help.aliyun.com/zh/model-studio/custom-mcp)
- [阿里云开发者社区：MCP Server 开发与部署实战](https://developer.aliyun.com/article/1741326)
- [Cherry Studio MCP 配置](https://docs.cherry-ai.com/advanced-basic/mcp/config)
- [WorkBuddy MCP Guide](https://www.workbuddy.ai/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/MCP-Guide)
- [QoderWork MCP](https://docs.qoder.com/qoderwork/mcp)
- [Codex：Windows MCP 路径导致启动卡住（OpenAI 社区）](https://community.openai.com/t/codex-desktop-app-hangs-on-startup-when-config-toml-contains-invalid-toml-escape-in-mcp-windows-path/1389631)
- [Codex：startup_timeout_sec（GitHub issue）](https://github.com/openai/codex/issues/11851)
- [mcpcat：-32000 Connection closed](https://mcpcat.io/guides/fixing-mcp-error-32000-connection-closed/)
