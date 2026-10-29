# 前端改版复查与修复（2026-10-30）

复查对象：工作树里未提交的 Fluent 2 / WinUI 外壳改版（40+ 文件）。结论：**设计方向成立，但有 4 处真实缺陷，已全部修好并验证**。

## 一、改版做了什么

| 层 | 内容 |
|---|---|
| 外壳 | NavigationView 式左侧导航（expanded / compact / minimal 三档）、Mica 背景、标题栏、页脚 |
| 令牌 | `fluent.css`（Fluent 2 色板、圆角、阴影、动效曲线、四种强调色） |
| 组件 | Header / Footer / Sidebar / PageSidebar / PageTitle / Pagination / Search / ThemeSelect / MobileMenuToggle / NavTree / Icon / Glyph |
| 新页面 | `/en|zh/docs/`（全部文档）、`/en|zh/settings/`（主题、强调色、字号、阅读宽度、动效、TOC、导航栏） |
| 分发 | 每页 `.md` 端点、`/llms.txt`、sitemap、Pagefind 索引 |
| 删除 | `ProductSwitcher.astro`、`@fontsource-variable/geist*` 与 800 行旧 `theme.css` |

评价：这不是换皮，是把 Starlight 的默认外壳换成了真正符合 Windows 用户肌肉记忆的界面（左侧 NavigationView、标题栏搜索、Fluent 卡片）。**方向对，细节有坑。**

## 二、发现的缺陷与修复

### 1. 全站 432 个 404 链接（严重）

外壳在 `src/lib/shell.ts` 的 `AREAS` 里为 5 个区域生成 `/{locale}/{area}/` 链接，但 `lab/` 只有 `method.mdx`，没有索引页 —— 每个页面的导航都指向 `/en/lab/`，全部 404（216 + 216）。

**修复**：新增 `en/lab/index.mdx`、`zh/lab/index.mdx` ——「实验室如何给页面定证据等级」的枢纽页（E1/E2/E3 含义、宿主机与虚拟机身份、徽章不承诺什么），并链到 `lab/method`。这也补上了站点一直缺的一个入口。

### 2. 「更宽的正文栏」开关无效（中）

设置页把 `wide` 存进 `localStorage`，脚本正确设置 `data-measure='wide'`，`--sl-content-width` 也从 46rem 变成 58rem —— 但 `.main-pane` 的宽度是固定 736px（46rem），所以**正文一点没变**。用户点了开关，界面毫无反应。

**修复**：`content.css` 增加

```css
:root[data-measure='wide'] .main-pane { width: min(100%, var(--sl-content-width)); }
```

实测：1280 宽下正文 648 → 692px，1024 宽下 736 → 864px，390 宽不变（移动端不该加宽），三档均无横向溢出。

### 3. 英文所有格被撑开（中，仅非 Windows 访客）

正文里 `Windows 11's` 渲染成 `Windows 11’ s`。排查结论：HTML 正确（`11’s`），问题在字体栈 —— `system-ui` 排在 CJK 字族之前，在把 `system-ui` 映射到 Noto Sans CJK 的 Linux 上，`U+2019` 拿到**全角**字形，宽度 16.02px（正常 3.56px），于是每个英文撇号后面都像多了个空格。

**修复**：把 `system-ui` 移到 Latin 字族之后（`-apple-system, BlinkMacSystemFont, 'Noto Sans', 'Helvetica Neue', Arial, system-ui, 'PingFang SC', …`）。Windows 仍命中 Segoe UI、macOS 仍命中 `-apple-system`，只有 Linux 落到 Noto Sans/Arial，撇号恢复 3.56px。

顺带清掉 `theme.css` 里指向已删除 Geist 字体的 `--sl-font`（自托管字体在改版时移除了，这条规则只产生回退）。

### 4. 两处 API 弃用（低）

- `content.config.ts` 从 `astro:content` 导入 `z` → 改为 `astro/zod`。
- `Search.astro` 用 `navigator.platform` 判断 ⌘ 键 → 加 `navigator.userAgentData?.platform` 回退。

`pnpm check` 的 hints 从 33 降到 2。

## 三、复查通过的部分

| 检查 | 结果 |
|---|---|
| 构建 | 433 页，0 错误 |
| 内部链接 | 42,019 条，**0 断链** |
| 结构 QA（8 页 × 中英 × 1280/390） | 32/32 通过，无 console error、无横向溢出 |
| 主题切换 | 浅色 ↔ 深色，持久化正常 |
| 搜索 | Pagefind 正常返回结果 |
| 移动端导航 | popover 面板正常开合（320px），语言切换在面板底部 |
| 设置项 | 强调色 / 字号 / 阅读宽度 / TOC / 动效均写入并跨页生效 |
| 可访问性 | 无缺失 alt、无无名按钮/链接、标题层级无跳级、`lang` 正确、main/nav/footer 齐全 |
| 双语 | `/zh/` 外壳字符串（主页、全部文档、区域、设置、导航提示）已全部翻译 |
| 深色对比度 | 正文 #d6d6d6 / 背景 #1d1f22 ≈ 11:1；次要文字 ≈ 7:1 |

## 四、留给你判断的（未改）

1. **重复的 Copy 按钮**：标题行有 `Copy page` 分裂按钮，`Tested on` 卡片里又有一个 `Copy`。两个都工作，但功能重叠，建议去掉卡片内那个。
2. **行内代码与标点**：`( Shift + F10 )` 里括号被 code 的水平内边距推开，看着像多了空格。加一条 `:is(p,li) code { margin-inline: -1px }` 之类的微调即可，属细节。
3. **CSS 体量**：`content.css 1341 + shell.css 940 + home.css 905 + fluent.css 327 + theme.css 259 ≈ 3.8k 行`，其中 `home.css` 只服务首页。若要长期维护，建议按「令牌 / 外壳 / 内容 / 首页」分层并清掉 `theme.css` 里剩余的历史变量。
4. **无自托管字体**：改版后完全依赖系统字体。Windows/macOS 观感最佳，Linux 会落到 Noto Sans。若想三平台一致，可只自托管 Segoe UI 的替代品（如 Inter/Selawik），但会牺牲「像 Windows」这一点。
5. **移动端语言切换只在抽屉里**：可用但不够显眼，双语站可考虑在标题栏保留一个紧凑的语言按钮。

## 五、验证命令

```bash
pnpm --filter @fleet/site-windows-homes build   # 433 pages
pnpm --filter @fleet/site-windows-homes check   # 0 errors / 0 warnings / 2 hints
```
