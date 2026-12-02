# 部署 WinBook 到 Cloudflare Pages

线上地址：<https://winbook.pages.dev>　绑定域名（待 DNS）：`winbook.fyi`、`www.winbook.fyi`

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

- 站点是纯静态，没有 Functions / KV / D1，一个 Pages 项目即可。
- `dist/` 里的 canonical 与 sitemap 指向 `https://winbook.fyi`，域名没生效前用 `pages.dev` 访问时二者不一致，属预期；域名生效后自洽。
- 旧项目 `windows-homes`（`windows-homes.pages.dev`）仍保留，可作为回滚点，确认新站稳定后可在面板删除。
