# MCPDev Pages 部署记录

## 当前状态

- 状态：`unbound`（域名 mcpdev.org 未绑定；整站 noindex：页面 meta + worker `X-Robots-Tag`）
- Cloudflare Pages 项目：`mcpdev-org`（与 `router-homes` 同一账号；经典 Pages 项目，创建时用了 `--force`，以免 Wrangler 把它改成 Workers 项目）
- 预览地址：https://mcpdev-org.pages.dev/
- 当前部署：`654d49b8`（2026-10-29，70 页 × en/zh，加入规范版本机制与 `/spec/latest/`）
- 上一个部署：`af1645d9`（2026-10-29，首次预览）

## 部署命令

在站点目录下运行（Wrangler 在 workspace 根目录会拒绝执行项目检测）：

```bash
pnpm check:mcp
cd sites/mcpdev-org
CLOUDFLARE_ACCOUNT_ID=<项目所属账号> pnpm exec wrangler pages deploy dist --project-name mcpdev-org --branch main --commit-dirty=true
```

账号 ID 用 `pnpm exec wrangler whoami` 查，不写进仓库。

## 2026-10-29 验收

| 路径 | 结果 |
|---|---|
| `/`（Accept-Language: zh-CN） | 302 → `/zh/` |
| `/en/`、`/zh/`、任意文章页 | 200，`x-robots-tag: noindex`，页面 `<meta name="robots" content="noindex, nofollow">` |
| `/zh-hans/learn/` | 301 → `/zh/learn/` |
| 不存在的路径 | 404 |
| `/en/spec/latest/`、`/zh/spec/latest` | 302 → `/{lang}/spec/2026-07-28/` |
| `/errors-index/zh.json`、`/search-aliases/en.json`、`/og/default-zh.png` | 200 |

## 绑定域名时

1. 在 Pages 项目里添加 `mcpdev.org`（和 `www`），确认 DNS 与证书生效。
2. `fleet.config.json` 里 `domainStatus` 改为 `verified`，`public/_worker.js` 的 `INDEXABLE` 改为 `true`，重新构建、部署。
3. 按 Router 的做法加主机归一化（`www`、`pages.dev`、部署别名 301 到 apex），验收 canonical、hreflang、sitemap。
