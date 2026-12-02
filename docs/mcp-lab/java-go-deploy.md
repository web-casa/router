# MCP Lab：Java（Spring AI）、Go、部署与鉴权

用途：`server/java/spring-ai`、`server/go/first-server`、`deploy/docker-reverse-proxy`、`deploy/oauth-basics` 四个页面的 E2 证据。环境同 `docs/mcp-lab.md`（本机 OrbStack Linux，**arm64**，Node 24.21，OpenJDK 25.0.4.1，Maven 3.9.9，Go 1.24.4 自动切换到 1.25 工具链，Docker 29.2.1），日期 2026-10-29。

harness 用法：`MCP_SERVERS=<列表>.json node examples/mcp/harness/src/probe.ts`，客户端 `@modelcontextprotocol/client@2.4.0`，每个 server 按 legacy / auto / pinned 三种方式连接。

## 版本核实（Maven Central、Go 模块缓存）

| 包 | 版本 | 备注 |
|---|---|---|
| `org.springframework.ai:spring-ai-starter-mcp-server-webmvc` | 2.0.2（稳定）；2.1.0-RC1 预发布 | starter 的 pom 依赖 `spring-boot-starter-web` 4.1.2 |
| `org.springframework.ai:spring-ai-mcp` 2.0.2 | 依赖 `io.modelcontextprotocol.sdk:mcp` **2.1.0** | 即实验 1 里只支持 2025-11-25 的 Java SDK |
| `org.springframework.boot:spring-boot-starter-parent` | 示例用 4.1.2（2.0.2 starter 所依赖的版本） | |
| `github.com/modelcontextprotocol/go-sdk` | v1.8.0 | `auth`、`oauthex` 包随 SDK 提供 |

Spring AI 注解：`spring-ai-mcp-annotations-2.0.2.jar` 中为 `org.springframework.ai.mcp.annotation.McpTool` / `McpToolParam`。`McpTool` 属性：`name`、`description`、`annotations`、`generateOutputSchema`、`title`、`metaProvider`。

配置项（`spring-ai-autoconfigure-mcp-server-common-2.0.2.jar` 的 `spring-configuration-metadata.json`）：`spring.ai.mcp.server.protocol` 默认 `streamable`；`spring.ai.mcp.server.stdio` 默认 `false`；`spring.ai.mcp.server.streamable-http.mcp-endpoint` 默认 `/mcp`。官方无状态 server 文档的属性表写的前缀是 `spring.ai.mcp.server.stateless`，与 jar 元数据不一致，以 jar 为准。

## 实验 C1：Go SDK v1.8.0 的 stdio 与 Streamable HTTP（E2）

示例：`examples/mcp/go/hello-server`（stdio）、`examples/mcp/go/http-server`（`mcp.NewStreamableHTTPHandler(…, &mcp.StreamableHTTPOptions{Stateless: true})`，监听 `127.0.0.1:8331/mcp`，外包 `http.NewCrossOriginProtection()`）。

| server | legacy | auto | pinned |
|---|---|---|---|
| go（stdio） | 2025-11-25 | 2026-07-28 | 2026-07-28 |
| go-http | 2025-11-25 | 2026-07-28 | 2026-07-28 |

Inspector 2.12.0 CLI：stdio `--protocol-era auto`、HTTP `--protocol-era modern` 调 `add a=2 b=3` 都返回 `structuredContent {"sum":5}` 与 `_meta` serverInfo。

curl 对 go-http（2026-07-28 请求，`_meta` 带版本与能力）：

- 正常：`200`，`Content-Type: text/event-stream`，结果 `resultType: "complete"`、`ttlMs: 0`、`cacheScope: "public"`（Python 示例是 `"private"`）。
- `GET /mcp`：`405 Method Not Allowed`，`Allow: POST`。
- 不带 `MCP-Protocol-Version` 头：`400`，`{"code":-32020,"message":"Mcp-Protocol-Version header is required for requests carrying \"io.modelcontextprotocol/protocolVersion\""}`。
- 不带 `Mcp-Method` 头：`400`，`{"code":-32020,"message":"missing required Mcp-Method header"}`。
- 不带 `Accept`：仍 `200`（该 SDK 不强制）。
- `Host: evil.example.com`（连接到 127.0.0.1）：`403`，`Forbidden: invalid Host header "evil.example.com"`。SDK 源码注释：经 localhost 地址到达、Host 不是 localhost 的请求被拒（`DisableLocalhostProtection` 可关）。
- `Origin: https://evil.example.com`：未加保护时 `200`（`StreamableHTTPOptions.CrossOriginProtection` 默认 nil，且已标 Deprecated，建议在外层包 `http.NewCrossOriginProtection()`）；加上后 `403`，`Sec-Fetch-Site: cross-site` 也是 `403`，同源 Origin `200`。harness（Node fetch，不带 Origin）不受影响。

进度通知：`count` 工具每秒调用一次 `req.Session.NotifyProgress`（仅当请求 `_meta.progressToken` 存在）。直连时 curl 每秒收到一条 `notifications/progress` 事件，最后是结果。

## 实验 C2：Spring AI 2.0.2（E2）

示例：`examples/mcp/java/spring-ai-server`（Spring Boot 4.1.2，Java 17 目标，`@McpTool` 返回 record `Sum`，`generateOutputSchema = true`）。Maven profile：默认 `http`（webmvc starter），`-Pstdio`（`spring-ai-starter-mcp-server`）。

### HTTP

| 配置 | legacy | auto | pinned |
|---|---|---|---|
| `protocol: STATELESS`（端口 8332） | 2025-11-25 | 2025-11-25（回退） | 失败：`Version negotiation failed: the server did not offer pinned protocol version 2026-07-28 via server/discover (no fallback in pin mode)` |

- 启动耗时：`Started Application in 1.995 seconds`（STREAMABLE）、`2.921 seconds`（STATELESS），JDK 25，arm64。
- STATELESS：`initialize` 返回 `200`，无 `Mcp-Session-Id`；`server/discover` → `{"code":-32601,"message":"Method not found: server/discover"}`；`GET /mcp` → `405`；`Host: evil.example.com` → `200`（不校验 Host）。
- STREAMABLE：`initialize` 返回 `Mcp-Session-Id`；不带会话的 `server/discover` → `400`，响应体是序列化的 Java 异常，`"message":"Session ID missing"`；不带会话的 `GET` → `400`；`Host` 同样不校验。
- Inspector CLI `--protocol-era auto` 调用 `add`：`structuredContent {"sum":5}`，文本内容为 `{"sum":5.0}`，`"isError":false`。
- 不写 `annotations` 时 `tools/list` 中的提示为 `readOnlyHint: false`、`destructiveHint: true`、`idempotentHint: false`、`openWorldHint: true`；写上 `@McpTool.McpAnnotations(...)` 后按所写值返回。

### stdio

- webmvc starter + `--spring.ai.mcp.server.stdio=true --spring.main.web-application-type=none`：应用打印 `Started Application`，随后进程退出（exit 0），stdout 上没有 JSON-RPC 回复；harness 报 `Connection closed`。
- 换成 `spring-ai-starter-mcp-server` 但保留 `protocol: STATELESS`：同样启动后退出、无回复。原因：jar 中 `McpServerAutoConfiguration`（含 stdio）带 `NonStatelessServerCondition`。stdio profile 改为 `protocol: STREAMABLE` 后，stdin 上的 `initialize` 得到 2025-11-25 的回复。
- 默认日志输出到 stdout：同一个 stdout 里先是十余行 Spring 日志，再是 JSON-RPC。`logging.threshold.console: "OFF"` 之后 stdout 只剩 JSON-RPC。`logging.pattern.console` 写成 YAML 空值时 logback 报 `ERROR in ch.qos.logback.classic.PatternLayout("") - Empty or null pattern.`，不采用。
- harness：干净的 stdio（`-Pstdio` + `--spring.profiles.active=stdio`）legacy/auto 通过，pinned 失败（同上）。带日志的版本（`--logging.threshold.console=INFO`）用 TS 客户端 v2 **也通过**——该客户端跳过了非 JSON 行。页面不据此说“日志无害”，只说本客户端容忍。

## 实验 C3：Docker + nginx 反向代理（E2）

文件：`examples/mcp/deploy/{Dockerfile,nginx.conf,compose.yaml}`。镜像：`golang:1.25-alpine` 构建、`alpine:3.22` 运行（成品 25.1MB，非 root 用户）、`nginx:1.29-alpine`（实际 `nginx/1.29.8`）。`docker compose -p mcpdev-forkc up --build -d`，代理发布在 `127.0.0.1:8380`，MCP 容器不发布端口。

- harness 经代理（`url: http://127.0.0.1:8380/mcp`）：legacy 2025-11-25、auto/pinned 2026-07-28，`add` 正常；Inspector CLI 同样正常。
- 带 `Host: mcp.example.com` 经代理：`200`。代理通过容器网络连到 MCP 容器，不是 localhost，Go SDK 的 Host 检查不触发。
- `GET /mcp` 经代理：`405`；`GET /`：`404`。

流式（`count n=3` 带 progressToken，记录每条 `data:` 到达时间）：

| 代理配置 | 结果 |
|---|---|
| 直连 Go server | 每秒一条 |
| nginx.conf（`proxy_buffering off`、`gzip off`） | 每秒一条 |
| 只删去 `proxy_buffering off`（缓冲为默认开） | **仍每秒一条** |
| 最简配置（只有 `proxy_pass`，上游 HTTP/1.0） | **仍每秒一条** |
| `gzip on; gzip_types text/event-stream application/json; gzip_min_length 0;` | 3 秒后**一次性**收到全部 4 条 |

结论：本次 nginx 1.29.8 的默认缓冲没有扣住事件；gzip 会。页面写“关缓冲、关 gzip”，并如实说明默认缓冲在本次测试中未造成延迟。

读超时（`proxy_read_timeout 2s`，`count n=3`）：

- 不带 progressToken（3 秒无输出）：`504 Gateway Time-out`，nginx 日志 `upstream timed out (110: Operation timed out) while reading response header from upstream`。
- Inspector CLI 同一调用：`{"error":{"code":"error","message":"Error POSTing to endpoint: <html>…504 Gateway Time-out…","status":504}}`，退出码 1。
- 带 progressToken（每秒一条事件）：正常收到 4 条事件。

同机代理到 127.0.0.1（`docker run --network host`，nginx 监听 8385，Go server 在 127.0.0.1:8331）：

- `proxy_set_header Host $host` 且客户端 Host 为 `mcp.example.com`：Go server `403`，`Forbidden: invalid Host header "mcp.example.com"`。
- 不设该头（nginx 默认发送 `proxy_pass` 里的主机 `127.0.0.1:8331`）：`200`。

实验结束后 `docker compose down --rmi local`，额外容器均已删除。

## 实验 C4：Go SDK 鉴权中间件（E2）

示例：`examples/mcp/go/auth-server`（`auth.RequireBearerToken` + `auth.ProtectedResourceMetadataHandler`，端口 8333，令牌校验为本地测试用的占位实现，读 `DEMO_TOKEN`）。

- 无令牌：`401`，`Www-Authenticate: Bearer resource_metadata="http://127.0.0.1:8333/.well-known/oauth-protected-resource/mcp", scope="mcp:tools"`，正文 `no bearer token`。
- 错误令牌：同样的 `401` 与头，正文 `invalid token`。
- `GET /.well-known/oauth-protected-resource/mcp`：`200`，`{"resource":"http://127.0.0.1:8333/mcp","authorization_servers":["https://auth.example.com"],"scopes_supported":["mcp:tools"],"bearer_methods_supported":["header"]}`。
- 正确令牌：`tools/list` 正常。
- Inspector 2.12.0 CLI 不带令牌：`{"error":{"code":"auth_required","message":"Interactive OAuth requires a TTY on stdin or stderr (or MCP_AUTO_OPEN_ENABLED=true). For CI/non-interactive runs use --stored-auth-only."}}`。
- Inspector CLI `--header "Authorization: Bearer <token>"`：调用成功。`--cli --help` 另列出 `--client-id`、`--client-secret`、`--client-metadata-url`（CIMD）、`--callback-url`。
- 没有搭授权服务器，完整 OAuth 流程（授权码 + PKCE + CIMD）未实测。

## 规范来源（2026-07-28，2026-10-29 读取）

- Authorization：HTTP 传输 SHOULD 遵循；stdio SHOULD NOT，改从环境变量取凭据；server MUST 实现 RFC 9728；客户端 MUST 带 `resource`（RFC 8707）；server MUST 校验令牌受众；MUST NOT 透传令牌；401 / 403 `insufficient_scope` / 400。
- Authorization Server Discovery：`WWW-Authenticate` 的 `resource_metadata` 优先；否则先试 `/.well-known/oauth-protected-resource/<路径>`，再试根路径；授权服务器元数据按 RFC 8414 与 OIDC 的顺序尝试；`issuer` 必须一致。
- Client Registration：优先级 预注册 → CIMD（`client_id_metadata_document_supported`）→ DCR（已弃用）→ 让用户填写；CIMD 的 `client_id` 是带路径的 https URL，文档至少含 `client_id`、`client_name`、`redirect_uris`。
- Security Considerations：客户端 MUST 用 PKCE（能用 S256 就用 S256），元数据缺 `code_challenge_methods_supported` 时 MUST 拒绝继续；授权服务器端点 MUST HTTPS；重定向 URI 必须是 localhost 或 HTTPS。
