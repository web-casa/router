# Router.Homes Pages 部署记录

## 当前状态

- 状态：`redirected-hosts`（apex 为唯一 canonical；`www`、`pages.dev`、hash 部署别名 301 到 apex）
- Cloudflare Pages 项目：`router-homes`
- 账号：项目所属的 Cloudflare 账号
- 当前生产部署：`656a4db0-23d6-4ea1-92c9-00dca0d70f38`（source `dc181b7`；Pages worker 主机归一化）
- 上一个生产部署：`1bde9f61-1f3e-4c11-b386-55811fbb40bc`（source `35408e7`，019 跨版本 SQM 页面），可回滚
- 生产别名：https://router-homes.pages.dev/
- 部署别名：https://656a4db0.router-homes.pages.dev/（worker 会 301 到 apex；Cloudflare 对部署别名仍有 noindex）
- 自定义域名：
  - `router.homes`（apex，active，id `5a5a15ac-a6e0-48ae-a2e7-24d0f3fd20c3`）
  - `www.router.homes`（active，id `ae364a3f-8b6f-4605-b6db-81d6d1525c7e`）
- DNS：Cloudflare NS `mary.ns.cloudflare.com` / `todd.ns.cloudflare.com`；apex 走 Cloudflare Pages
- 生产内容：`sites/router-homes/dist`，287 个页面（7 语言）+ 404；`/` 301 `/en/`；`/zh-hans/*` 301 `/zh/*`
- 生产响应：apex `/en/` 200，无 `x-robots-tag: noindex`；canonical 指向 `https://router.homes/...`
- robots：`public/robots.txt`，允许抓取并声明 `https://router.homes/sitemap-index.xml`
- 主机归一化：`www.router.homes`、`router-homes.pages.dev`、hash 部署别名均 301 到 apex；`preview.router-homes.pages.dev` 保持 preview/noindex

## 历史 placeholder

- 目录：`deploy/golden-placeholder/`
- 文件：`index.html`、`404.html`、`_headers`、`robots.txt`、`favicon.svg`
- 文件摘要（对 `sha256sum` 列表再取 SHA-256）：
  `852fc3a43e9996f7e1224505cbd6595311b7259eac0e54a2b3dd1fa403dc54d4`
- 首次 placeholder 生产部署：`212fc100-eb06-45d4-b0bb-d88e52f515e7`
- 保留用于回滚；已不是当前生产内容。

## 验收

### 2026-10-26 自定义域名

Wrangler OAuth 部署 `656a4db0`（需 `CLOUDFLARE_ACCOUNT_ID=d21ea03ded5500cc6d6bb84f8f27b7d0`，账号有多个）；Cloudflare Pages 自定义域名、DNS、主机归一化 worker、UEFI/squashfs、WireGuard 全隧道、跨版本升级、架构/kmod/postinst、光猫桥接、旁路由拓扑、设备选择、IPTV 单线复用、Docker、IPv6/DDNS/CGNAT 与 019 SQM 重装页面已生效；OpenClash 页面已按合规要求从 7 语言下架，旧 URL 301 到 package-sources；019 增加跨版本升级后 SQM 安装证据。

```bash
curl -sSI https://router.homes/
curl -sSI https://router.homes/en/
curl -sSI https://router.homes/en/does-not-exist/
curl -sS  https://router.homes/robots.txt
curl -sS  https://router.homes/sitemap-index.xml
```

结果：

- apex `/`：301 → `/en/`
- apex `/en/`：200
- apex `/en/network/dns/`：200，canonical `https://router.homes/en/network/dns/`
- hreflang：en、zh-CN、zh-Hant、es、de、fr、ja、x-default 均指向 `router.homes`
- 不存在路径：404
- `/zh-hans/network/dns/`：301 → `/zh/network/dns/`
- `robots.txt`：允许抓取，Sitemap 指向 `https://router.homes/sitemap-index.xml`
- `sitemap-index.xml`：200，覆盖 7 语言
- TLS：apex 正常；HTTP → HTTPS 301
- apex `/en/`：无 `x-robots-tag: noindex`
- `router-homes.pages.dev` / `www` / hash 部署别名：301 到 apex
- preview alias：200 + `x-robots-tag: noindex`（预期）

### 主机归一化（已完成）

由于当前 Wrangler OAuth token 没有 Bulk Redirects/Rulesets 写权限，改用 Pages advanced mode 的 `sites/router-homes/public/_worker.js`。该 worker 只处理主机名和 `/zh-hans` 别名，其他请求交给 `env.ASSETS.fetch`。已验证：

- `https://www.router.homes/zh/network/dns/?x=1` → 301 `https://router.homes/zh/network/dns/?x=1`
- `https://router-homes.pages.dev/` → 301 `https://router.homes/en/`
- hash 部署别名 → 301 apex
- `preview.router-homes.pages.dev` → 200 + `x-robots-tag: noindex`（不重定向）
- apex `/` → 301 `/en/`；`/zh-hans/*` → 301 `/zh/*`；静态资源 200；404 正常

目标条目（保留为 dashboard 备选方案）：

| Source | Target | Status | Options |
|---|---|---|---|
| `www.router.homes` | `https://router.homes` | 301 | preserve query string, subpath matching, preserve path suffix |
| `router-homes.pages.dev` | `https://router.homes` | 301 | preserve query string, subpath matching, preserve path suffix |

canonical 已指向 apex；`pages.dev` / `www` 已归一化。

## GitHub Actions

- `.github/workflows/pages-placeholder.yml`：手动重发 noindex placeholder，使用 `cloudflare/wrangler-action@v3`。
- `.github/workflows/pages-content.yml`：手动、二次确认、受仓库变量 `PAGES_CONTENT_ENABLED=true` 保护；仅在域名绑定并验收后使用。
- 需要的仓库 secrets：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`。
- 需要的手动变量：`PAGES_CONTENT_ENABLED`（默认不设置）。
- 当前仓库没有配置 git remote，因此 workflow 文件已写入但还没有推送到 GitHub。

## 回滚

- 回滚到 placeholder：Cloudflare Pages 项目 → Deployments → `212fc100-...` → Rollback；或重跑 `pages-placeholder.yml`。
- 回滚到多语言上线前：Cloudflare Pages 项目 → Deployments → `b03da577-...` → Rollback（en/zh 75 页）。
- 回滚到 placeholder：见上一条 `212fc100-...`。
- 不要删除 preview/placeholder 部署记录，保留验收和回滚证据。

## 下一步：绑定与收尾

1. 在 Cloudflare 添加 `router.homes` zone（把 Spaceship NS 改为 Cloudflare NS，先备份现有 DNS/MX/TXT）。
2. Pages 项目 → Custom domains → 添加 apex `router.homes` 和 `www.router.homes`；明确唯一 canonical 主机。
3. 验证 TLS、apex/www、`/` 根 301、`/en/`、`/zh/`、404、`x-robots-tag`。
4. 绑定后补正式 `robots.txt` 与 sitemap 指令，并重新验收 canonical。
5. 后续发布继续用上面的 Wrangler OAuth 部署；除非改变决定，不需要设置 `PAGES_CONTENT_ENABLED` 或 Cloudflare 密钥。
6. live 后把 `router-homes.pages.dev/*` 301 到正式域名，避免双主机收录。
