# Phase 0 验收报告（2026-10-20）

> **历史报告**：本文的“9 页 / 4 对 / 2 语言”只描述 Phase 0 竖切。当前站点已发布 7 种语言、38 页/语言、266 个构建页面，自定义域名 `router.homes` 已 active；当前部署与域名状态以 [`pages-deploy.md`](pages-deploy.md) 为准。下文“尚未完成”中关于 Pages/域名的行已更新，其余计数保留为历史记录。

## 范围

- pnpm workspace + `fleet.config.json` + `@fleet/docs-kit` 配置工厂。
- `sites/router-homes`：Starlight 0.42 / Astro 7，无 `root` locale，显式 `/en/` + `/zh/`。
- 双语页面：首页、Overview、DNS、PVE（4 对 / 8 页）。
- 组件：`EnvCard`、`Step`、`TopologyTable`。
- 校验：`scripts/validate.ts`、`scripts/checks/i18n.ts`。

## 已通过

| 检查 | 结果 |
|---|---|
| `pnpm validate` | ✓ fleet 配置、站点目录、中英配对 |
| `pnpm check` | ✓ 构建 9 页；Pagefind 索引 9 个 HTML；sitemap 生成 |
| 根 `/` | ✓ `301 Location: /en/`（Wrangler Pages dev 实测） |
| `/en/`、`/zh/` | ✓ 200 |
| `/zh/only-en/` | ✓ 404（单语夹具已移出 `src/content/docs`） |
| 配对负例 | ✓ 临时加入 `en/only-en` 后 `pnpm validate` 退出 1；移除后通过 |
| canonical | ✓ EN `https://router.homes/en/network/dns/`；ZH `.../zh/network/dns/` |
| hreflang | ✓ `en`、`zh-CN`、`x-default`；成对页面双向 |
| sitemap | ✓ 只含成对页面，无 `only-en` |
| Pagefind | ✓ 生成 `zh-cn` 与 `en` 两个索引，各 4 页 |
| 构建耗时 | ~1.5s（9 页，Phase 0 规模） |

## 关键发现

1. **Starlight 无 root locale 可以显式 `/en/` + `/zh/`**。生成的 Astro i18n 为 `prefixDefaultLocale: true`；根路径不会自动跳转，`public/_redirects` 的 `/ /en/ 301` 在 Pages dev 下实测生效。
2. **Starlight 会为缺译内容生成 fallback**。把 `en/only-en/` 留在 `src/content/docs` 时，构建生成了 `/zh/only-en/`，并写入 canonical、hreflang、sitemap。因此 v1 规则改为：**单语页面只放 `content/drafts/`，不进入 `src/content/docs`**；`scripts/validate.ts` 在构建前强制中英文件配对。
3. **canonical/hreflang/sitemap 在成对页面上正确**。`x-default` 指向英文；中文 canonical 不指向英文。
4. **MDX 组件可用**，不需要在 Starlight 之前显式加 `mdx()` 集成；Starlight 自带 expressive-code/集成顺序，手动加 `mdx()` 会报 integration order 错误。
5. **Pagefind 生成双语索引**，并已完成 43 条正向 + 5 条负向查询的浏览器/Pagefind UI 验收；见 `docs/search-acceptance.md`。
6. Hero action 的 `icon` 必须是 SVG 字符串，不能用 `right-arrow` 名称；Phase 0 先移除以保证构建。

## 尚未完成

- DNS、PVE、AGH、005 LuCI、006 LAN、007 WAN DHCP、008 有线 AP、009 旁路网关、018 备份恢复、019 固件升级（同版本 + 24.10→25.12 跨版本）、014 软件源、015 无法上网、016 进不去后台、017 插件装不上、025 SQM 配置/启停、043 OpenClash 安装/停用恢复已用临时 VM 做 E2；002、041 仍为 E1；003 x86 镜像选择已用 PVE VM 做 E2（BIOS/ext4 + UEFI/squashfs）；012 IPv6 已用 VM 做 LAN ULA/RA/SLAAC E2（无上游 GUA/PD）；021/022 WireGuard 已用 VM 200 + PVE netns 做服务端/客户端握手、隧道 ping、HTTP，并补测全隧道/DNS/公网 E2（无 WAN 映射/手机）；023 DSA VLAN、024 访客 Wi-Fi 已按官方文档补 E1，未做真实硬件验证；008 的 Wi-Fi/真实上游、009 的纯单臂旁路、015 的间歇/物理/应用层、007 的 PPPoE、017 的错误架构、kmod ABI 与受控 postinst 失败已测（真实上游 postinst bug 未测）、025 的真实线路性能、043 的代理运行/分流未测；OpenClash 严格限定兼容性/DNS/停用恢复，不含代理订阅或绕过内容。
- 搜索验收：43/43 正向 + 5/5 负向，Top 5；22/22 alias 场景通过；见 `docs/search-acceptance.md`。
- Pagefind extended 中文分词配置与查询扩展层。
- Pages：自定义域名 `router.homes` 已绑定并 active；生产部署 `022daf0e...`（source `c184764`，266 页）；canonical/hreflang/sitemap/404/robots 已验收；`www`、`router-homes.pages.dev` 与 hash 部署别名已 301 到 apex；见 `docs/pages-deploy.md`。
- 真实设备 E3 测试。
- `16 + 8` 第 2 周 gate 的耗时统计。

## 复现命令

```bash
pnpm install
pnpm validate
pnpm check
# 可选：Pages 本地路由/404
XDG_CONFIG_HOME=$PWD/.wrangler/config WRANGLER_HOME=$PWD/.wrangler \
  pnpm exec wrangler pages dev sites/router-homes/dist --port 8788
```

## 已知警告

- Starlight 构建提示 `i18n` collection 为空、`docs → 404` entry 未找到；`404.html` 仍正常生成，Phase 1 清理。
- `astro check` 已通过：0 errors / 0 warnings / 19 个 `z` 弃用 hints。pnpm isolated 下需在根 devDependencies 保留 `@emnapi/core`、`@emnapi/runtime`，否则 `@astrojs/check` 启动时会报缺包。
- 当前 Phase 1 的 DNS 页是 E1 草稿（`tested: false`），不是 E2/E3 结论；下一步按 `tests/recipes/dns-25.12-x86.md` 复现。
