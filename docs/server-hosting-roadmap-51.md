# Windows Server 应用托管 51 篇路线图

状态：Phase 1 完成（1-11）；Phase 2 完成（12-17、51）；Phase 3 完成（18-31，2026-10-29）；Phase 4 完成（32-37，2026-10-29）；Phase 5 进行中（38-42 已完成，2026-10-29）
目标：在 Windows.Homes 的 Server 区补齐 **Web Server → 多版本运行时 → TLS/流量 → 安全运维 → 可靠性** 的完整托管栈，中英双语。

## 为什么是 51 篇

用户选定 50 个方向，另加 1 篇 HTTP/3 专题。按 6 个 Phase 交付：

| Phase | 内容 | 篇数 |
|---|---|---|
| 1 | IIS 基础与托管模型（1-11） | 11 |
| 2 | Nginx/Apache/Caddy + HTTP/3（12-17、51） | 7 |
| 3 | 多版本 PHP/Java/Node/Python（18-31） | 14 |
| 4 | 域名、TLS 与流量（32-37） | 6 |
| 5 | 安全运维（38-46） | 9 |
| 6 | 可靠性与交付（47-50）+ 全站 QA | 4 |
| **合计** |  | **51** |

## 事实边界

- **HTTP/3**：IIS/ASP.NET Core 在 Windows Server 2022 / Windows 11+ 支持；需要 HTTPS 绑定和 `EnableHttp3`，Alt-Svc 要由应用或 IIS 发送。Nginx 的 `ngx_http_v3_module` 官方明确不能构建在 Win32；Windows 上的 Nginx 不做 HTTP/3 终止，HTTP/3 用 IIS、Linux Nginx/Caddy 或边缘/CDN。
- **PHP on Windows**：官方 PHP 走 FastCGI/PHP-CGI；不要写“Windows php-fpm 官方支持”。
- **Nginx on Windows**：适合实验、内网、兼容；不写成 Linux 级高并发生产方案。
- **EOL**：文章 31 引用 [eol.wiki](https://eol.wiki) 做版本盘点入口，同时要求核对 PHP/Java/Node/Python/.NET 官方支持矩阵；不把第三方日期当唯一依据。
- **不写**：激活工具、破解、未授权镜像、绕过许可、真实攻击利用步骤。

## Phase 1 — IIS 基础（11，已完成）

进度：1 IIS 安装、2 站点/应用/虚拟目录、3 应用池身份、4 绑定/主机头/SNI、1-11 全部完成；IIS/PHP 截图来自 VM 361 Windows 11 26H2，页面标 E1（PHP FastCGI 机制为 E2-Win11）。


| # | 页面 | slug | 关键产出 |
|---|---|---|---|
| 1 | IIS 安装与最小角色 | `server/web/iis-install` | Desktop/Core、必需模块、默认站点清理 |
| 2 | 站点/应用/虚拟目录/应用池 | `server/web/iis-sites` | 四层模型、隔离选择 |
| 3 | 应用池身份与 NTFS 权限 | `server/web/iis-app-pools` | ApplicationPoolIdentity、ACL |
| 4 | 绑定/主机头/SNI/多站点 | `server/web/iis-bindings` | 多域名、证书绑定 |
| 5 | URL Rewrite 与重定向 | `server/web/iis-url-rewrite` | 规则顺序、301/302 |
| 6 | ARR 反向代理 | `server/web/iis-arr` | Node/Java/Python 前置 |
| 7 | IIS FastCGI 与 PHP | `server/web/iis-php` | PHP-CGI、FastCGI 池 |
| 8 | HttpPlatformHandler | `server/web/iis-node-python` | Node/Python 进程托管 |
| 9 | IIS 日志/失败请求跟踪/ETW | `server/web/iis-logs` | 500/503 定位 |
| 10 | 请求过滤/上传/超时 | `server/web/iis-request-limits` | 413/504 |
| 11 | 配置备份/导出/共享配置 | `server/web/iis-config` | 迁移与回滚 |

## Phase 2 — Nginx/Apache/Caddy + HTTP/3（7，已完成）

12-17、51 全部完成；Nginx 1.28.0 在 VM 361 8081 实测，页面标 E1。HTTP/3 明确 IIS 支持条件与 Nginx Win32 不能构建 `ngx_http_v3_module`。

| # | 页面 | slug | 关键产出 |
|---|---|---|---|
| 12 | Windows Nginx 安装为服务 | `server/web/nginx-install` | 目录、`nginx -t`、WinSW/NSSM |
| 13 | Nginx 多站点/反代 | `server/web/nginx-sites` | server blocks、Host、WebSocket |
| 14 | Nginx + PHP FastCGI | `server/web/nginx-php` | PHP-CGI 池、权限 |
| 15 | Nginx TLS/HTTP2/限流 | `server/web/nginx-tls` | 证书、限流、真实 IP |
| 16 | Apache 2.4 遗留 | `server/web/apache-legacy` | 只讲兼容/迁移 |
| 17 | Caddy 自动 TLS | `server/web/caddy` | 小团队快速上线 |
| 51 | HTTP/3 on Windows Server | `server/web/http3` | IIS/ASP.NET Core、Alt-Svc、Nginx Win32 限制 |

## Phase 3 — 多版本运行时（14，已完成）

18-31 全部完成；PHP 8.4 FastCGI 在 VM 361 验证，其余 E1。EOL 页引用 eol.wiki 并强调官方矩阵复核。

| # | 页面 | slug | 关键产出 |
|---|---|---|---|
| 18 | PHP 多版本并存 | `server/runtimes/php-multi-version` | 每版本独立 FastCGI 池 |
| 19 | PHP 扩展/php.ini/OPcache | `server/runtimes/php-config` | 每站点配置 |
| 20 | Java 多版本/JDK | `server/runtimes/java-multi-version` | 每服务 JAVA_HOME |
| 21 | Tomcat 多实例 | `server/runtimes/tomcat-instances` | 端口、CATALINA_BASE、服务 |
| 22 | Java 反代/WebSocket/内存 | `server/runtimes/java-proxy` | 超时、堆、线程 |
| 23 | Node 多版本 | `server/runtimes/node-multi-version` | nvm/fnm 全局切换陷阱 |
| 24 | Node 作为 Windows 服务 | `server/runtimes/node-service` | NSSM/WinSW/PM2 |
| 25 | Node 反代/WebSocket | `server/runtimes/node-proxy` | upgrade、长连接 |
| 26 | Python 多版本 | `server/runtimes/python-multi-version` | `py -3.x`、venv |
| 27 | Python WSGI | `server/runtimes/python-wsgi` | waitress + IIS/Nginx |
| 28 | ASP.NET Core Hosting Bundle | `server/runtimes/aspnet-core` | ANCM、应用池 |
| 29 | Go 单二进制服务 | `server/runtimes/go-service` | 服务化、反代 |
| 30 | 多语言共存模型 | `server/runtimes/multi-runtime` | 端口/进程/权限边界 |
| 31 | 运行时 EOL 矩阵 | `server/runtimes/eol` | eol.wiki + 官方矩阵 |

## Phase 4 — 域名、TLS、流量（6，已完成）

32-37 全部完成；均为 E1。

| # | 页面 | slug | 关键产出 |
|---|---|---|---|
| 32 | DNS/主机名/多站点 | `server/tls/dns` | A/CNAME、内外网、SNI |
| 33 | 证书申请/win-acme 续期 | `server/tls/certificates` | HTTP-01/DNS-01、IIS 绑定 |
| 34 | TLS/Schannel/密码套件 | `server/tls/schannel` | 协议、ECDHE、禁用旧 TLS |
| 35 | HTTP/2、压缩、缓存 | `server/tls/http2` | IIS/Nginx 静态缓存 |
| 36 | 反代真实 IP/路径/主机头 | `server/tls/proxy-headers` | XFF、path base、循环 |
| 37 | 大文件/超时/缓冲 | `server/tls/large-files` | 413/504 两侧限制 |

## Phase 5 — 安全运维（9，已完成 5）

进度：38 基线、39 响应头、40 WAF、41 认证、42 最小权限已完成；均为 E1。剩余 43 上传/路径遍历、44 日志/SIEM、45 补丁/供应链、46 备份/IR。

| # | 页面 | slug | 关键产出 |
|---|---|---|---|
| 38 | IIS/Nginx 安全基线 | `server/security/baseline` | 默认页、模块、目录浏览 |
| 39 | 安全响应头 | `server/security/headers` | HSTS/CSP/XFO/Referrer |
| 40 | WAF/ModSecurity/限流 | `server/security/waf` | 规则、误杀、先记录后拦截 |
| 41 | 认证 | `server/security/auth` | Windows/AD、Basic、JWT/OIDC |
| 42 | 最小权限/服务账户/gMSA | `server/security/least-privilege` | 应用池、服务账户 |
| 43 | 上传/路径遍历/RCE 防护 | `server/security/upload` | 不可执行目录、文件名 |
| 44 | 日志/审计/SIEM | `server/security/logging` | IIS/Nginx/Windows 事件 |
| 45 | 漏洞/补丁/供应链 | `server/security/patching` | 依赖、SBOM 思路 |
| 46 | 备份/恢复/事件响应 | `server/security/backup-ir` | 配置/证书/应用恢复 |

## Phase 6 — 可靠性与交付（4）

| # | 页面 | slug | 关键产出 |
|---|---|---|---|
| 47 | PerfMon/性能计数器 | `server/ops/perfmon` | CPU/内存/磁盘/连接 |
| 48 | 健康检查/进程守护 | `server/ops/health` | IIS 快速失败、上游检查 |
| 49 | ARR/双机反代 HA | `server/ops/ha` | 会话、共享配置 |
| 50 | DSC/CI-CD/容器边界 | `server/ops/deploy` | 制品部署、Windows Containers |

## 截图与 SEO 选题

每个 Phase 选 1-3 个“搜索意图明确 + 能出真实界面”的页面做重点截图，不平均分配：

| Phase | 截图页 | SEO 意图 |
|---|---|---|
| 1 | 1、3、4、7 | iis install / app pool permissions / iis multiple sites / iis php |
| 2 | 12、13、51 | nginx windows server / nginx reverse proxy / windows server http3 |
| 3 | 18、20、23、26 | php multiple versions iis / java multiple versions windows / node windows service / python iis |
| 4 | 33、34 | iis ssl certificate auto renew / windows server tls |
| 5 | 38、39、40 | iis security headers / iis waf / nginx waf |
| 6 | 47、48 | windows server performance monitor / iis health check |

## 真机/实验计划

当前 PVE：`/` 28GB 可用、约 1GB available RAM；没有 Server 2025 ISO。先解决实验资源，再写 E2：

1. **首选**：新建 VM 362，Windows Server 2025 Standard（Desktop Experience），4 vCPU / 8GB / 100GB，评估版 180 天，按文章打快照。
2. 若 RAM 不足：确认 911/912 等空闲 VM 可停后释放，或临时把 Phase 1 放在 VM 361（Windows 11 26H2）做 **E2-Win11**，页面明确标注“Server 2025 专属行为未复现”。
3. 不把 Windows 11 截图冒充 Server 2025。
4. Phase 1 先测 IIS + 静态站点 + PHP；Phase 2 测 Nginx；Phase 3 多运行时；Phase 4 TLS/HTTP3；Phase 5 基线/headers；Phase 6 PerfMon/健康检查。
5. HTTP/3 只在支持的环境实测（IIS/Windows 11 或 Server 2022+）；Nginx Windows 不测 HTTP/3，文章明确写“不能构建”。

## 验收

- 51 篇 × 中英 = 102 页
- 构建 0 errors；新增页 1280/390 无溢出；内部链接 0 broken
- 每篇 frontmatter 有 build、证据、日期、sources
- 截图只来自真实实验；没有伪造界面
- Phase 结束更新本文件与 `WINDOWS_DOCS_PLAN.md`
