# 部署 WinBook 到 Cloudflare Pages

线上地址：<https://winbook.fyi>（Pages 项目：`winbook.pages.dev`，已通过 `dist/_worker.js` 归一化至主域）

| 项 | 值 |
|---|---|
| Pages 项目 | `winbook` |
| 生产分支 | `main` |
| 账户 | `d21ea03ded5500cc6d6bb84f8f27b7d0`（cjw.bbs@gmail.com） |
| 构建产物 | `sites/windows-homes/dist` |
| 上次部署 | 2026-10-31，部署 `c4d42e20`，435 页 |

## 日常部署

```bash
pnpm --filter @fleet/site-windows-homes build
pnpm --filter @fleet/site-windows-homes deploy      # = wrangler pages deploy dist --project-name=winbook
```

`wrangler` 需要先完成一次授权：`npx wrangler login`（浏览器 OAuth，令牌存在 `~/.config/.wrangler/`）。
在没有直连浏览器的环境里，可以让 wrangler 把配置写在工作区内：

```bash
XDG_CONFIG_HOME=$PWD/.fleet/xdg npx wrangler login
```

## 自定义域名

Pages 项目里已绑定 `winbook.fyi` 与 `www.winbook.fyi`，但**DNS 记录需要在 Cloudflare 面板补两条**（wrangler 的 OAuth 令牌没有 `dns_records:write` 权限，无法自动创建）：

| 类型 | 名称 | 内容 | 代理状态 |
|---|---|---|---|
| CNAME | `winbook.fyi` | `winbook.pages.dev` | 已代理（橙色云） |
| CNAME | `www.winbook.fyi` | `winbook.pages.dev` | 已代理（橙色云） |

补完后 Cloudflare 会自动签发证书，状态从 `pending` 变成 `active`。查状态：

```bash
curl -s "https://api.cloudflare.com/client/v4/accounts/d21ea03ded5500cc6d6bb84f8f27b7d0/pages/projects/winbook/domains" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" | jq '.result[] | {name,status}'
```

## 注意

- 站点由静态资源与构建期生成的 `dist/_worker.js`（由 `src/worker.template.txt` + `fleet.config.json` + `src/data/redirects.ts` 编译）共同构成，不需要 KV / D1。
- 当 `fleet.config.json` 中 `windows-homes.deploy.domainStatus` 为 `redirected-hosts` 时，构建产物自动放开搜索引擎索引（移除 `noindex`）并由 `_worker.js` 将 `www.winbook.fyi`、`winbook.pages.dev`、`windows-homes.pages.dev` 及非 `preview.` 哈希预览子域 301 归一化至 `https://winbook.fyi`。
- 旧项目 `windows-homes`（`windows-homes.pages.dev`）仍保留，可作为回滚点，确认新站稳定后可在面板删除。
