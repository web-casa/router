# Windows.Homes Phase 0 实施记录

日期：2026-10-27  
范围：单站三区竖切（脚手架、导航隔离、内容模型、组件、双语样例、构建与路由验收）。  
状态：**可构建、可本地预览**；域名未绑定，GPU/PVE 模板尚未开工。

## 1. 已交付

### 1.1 站点

- `sites/windows-homes/`：Astro 7 + Starlight 0.42，复用 `@fleet/docs-kit`。
- `fleet.config.json` 新增 `windows-homes`（`deploy.enabled=false`，`domainStatus=unbound`）。
- 根 `package.json` 新增：
  - `pnpm dev:windows`
  - `pnpm build:windows`
  - `pnpm check:windows`
- 双语：`en`（源）+ `zh`；`sourceHash` 暂豁免（`hashExempt: ["zh"]`）。
- 根 `/` 301 到 `/en/`；`/zh-hans/*` 301 到 `/zh/*`。

### 1.2 信息架构

| 区 | 路由 | 侧边栏 |
|---|---|---|
| Windows | `/en/windows/`、`/zh/windows/` | 仅 Windows + Lab |
| Server | `/en/server/`、`/zh/server/` | 仅 Server + Lab |
| Hardware | `/en/hardware/`、`/zh/hardware/` | 仅 Hardware + Lab |
| Lab | `/en/lab/method/`、`/zh/lab/method/` | 全部（共享页） |
| 首页 | `/en/`、`/zh/` | splash，无侧边栏 |

隔离实现：

- `components/Sidebar.astro` 覆盖 Starlight 默认侧边栏，按路由 id 的产品前缀过滤；共享组（Lab）始终显示。
- `components/ProductSwitcher.astro`：WIN / SRV / HW 三选一，当前区高亮。
- `components/Head.astro`：按产品注入 `<meta data-pagefind-filter="product" ...>`，供 Pagefind 过滤（过滤 UI 未做）。
- 三区各有独立落地页；跨区只互链，不混排。

### 1.3 内容模型

`src/content.config.ts` 在 Starlight schema 上扩展：

- `pageType`：concept / task / tweak / method / troubleshoot / lab / role / vendor / platform。
- `testedBuilds`、`edition`、`arch`。
- `evidenceLevel` E1–E3、`measurement` M-V/M-P、`riskLevel` R0–R3、`track` stable/extreme。
- `vendor`、`tier` A/B、`officialSupport`。
- `errorCodes`、`dllNames`、`symptoms`、`aliases`、`sources`、`sourceHash`。

### 1.4 组件

| 组件 | 状态 |
|---|---|
| `BuildCard` | 可用，读 frontmatter 回退 |
| `EvidenceBadge` | E1–E3 + M-V/M-P + 核验日 |
| `RiskBadge` | R0–R3 + Stable/Extreme |
| `TweakLedger` | 表格 + 风险 + 回滚 |
| `VendorCard` | Tier/官方支持/驱动 |
| `Step` | 设置/终端/PVE/VM/物理机 + 预期 |
| `PageSources` | 读 frontmatter `sources` |
| `ProductSwitcher` | 三区切换 |
| `Sidebar` | 按区过滤 |
| `Head` | Pagefind product meta |

### 1.5 样例页（11 主题 × 2 语言）

- Windows：版本选择、游戏测量、DLL/0xc000007b。
- Server：2025 版本与许可。
- Hardware：总览矩阵、NVIDIA。
- Lab：测试方法（E1–E3、M-V/M-P、PVE 基线）。
- 三个区落地页 + 双语首页。

**注意**：样例页中的性能数字均为“待测”占位；`tested: false`，没有伪造实测。DLL/游戏页的方法与边界是正文，不是 E2 结论。

## 2. 验收

```bash
pnpm validate          # fleet 配置 + 双语配对
pnpm check:windows     # validate + astro check + build
```

结果（2026-10-27）：

- `fleet config valid: 2 site(s)`
- `astro check`：0 errors / 0 warnings / 30 个 Zod 弃用 hint
- 构建：23 个 HTML（22 页 + 404），Pagefind 索引 23 个文件
- 路由（Wrangler Pages dev，本地）：
  - `/` → 301 `Location: /en/`
  - `/en/`、`/zh/`、`/en/windows/`、`/zh/server/start/editions-licensing/` → 200
  - `/en/does-not-exist/` → 404（不重定向到首页）
  - `/zh-hans/windows/` → 301 `/zh/windows/`
- canonical/hreflang：
  - EN 自指 `https://windows.homes/en/windows/start/versions/`
  - ZH 自指 `https://windows.homes/zh/windows/start/versions/`
  - hreflang en / zh-CN / x-default 双向正确
- sitemap：22 个 URL（11 × 2）
- 侧边栏隔离：Windows 页不含 Server/Hardware 组；Server 页不含 Windows；Lab 页显示全部
- 搜索：中文查询“内存完整性”可返回结果；`data-pagefind-filter="product[content]"` 已注入。
  - Pagefind 实测：查询 `0xc000007b` → 全部 2 条，`product=windows` 2 条，`product=server` 0 条。
  - 过滤 UI（全部/Windows/Server/Hardware 切换）尚未做，数据层已可用。

## 3. 未完成 / 下一批

1. **域名**：`windows.homes` 无 DNS 记录，但未查注册状态；备选 `pc.homes`、`winlab.homes`。
2. **PVE/GPU 直通模板**：尚未创建 26H2/Server 2025 模板、VirtIO 0.1.271、vTPM、快照与测量管线。
3. **内容**：样例页是骨架；18 主题的完整内容与中文翻译未开始。
4. **功能**：症状索引、DLL 查询器、性能库只有 schema/组件；数据与页面未做。
5. **搜索 facet UI**：已注入 meta，但 Starlight 搜索界面未加“全部/Windows/Server/Hardware”切换。
6. **部署**：`deploy.enabled=false`；未建 Pages 项目、未发 placeholder、未绑定域名。
7. **Win10 迁移页**：按方案保留为 Phase 2 建议项。
8. **Zod 弃用 hint**：Starlight 0.42 的 `astro:content` 类型提示；不影响构建，等上游。

## 4. 复现

```bash
pnpm install
pnpm check:windows
pnpm dev:windows   # http://localhost:4321

# 本地 Pages 路由（可选）
XDG_CONFIG_HOME=$PWD/.wrangler/config WRANGLER_HOME=$PWD/.wrangler \
  pnpm exec wrangler pages dev sites/windows-homes/dist --port 8789
```

## 5. 下一步建议

1. 先定域名，再建 Pages 项目 + noindex placeholder（六态流程）。
2. 建 PVE 26H2 模板（q35/OVMF/vTPM/VirtIO 0.1.271）与 Server 2025 评估版模板；跑第一个 E2 记录。
3. 把样例页从“骨架”推进到 E2：安装、DLL、Server 许可、NVIDIA 驱动各 1 页。
4. 再决定是否先做 6 周预览版（8 主题/16 页）还是直接进 18 主题 MVP。

## 6. 暂停记录（2026-10-27）

- 用户暂停任务，优先把 PVE 资源让给其他任务。
- 为检查现有 Windows 环境，曾启动 VM 100（Windows 11 Enterprise LTSC 2024，build 26100.9711）；宿主内存不足，KVM 进程被 OOM 杀掉，不是正常关机。下次启动可能触发磁盘检查/自动修复。
- 实验克隆 `360 win11-ltsc-lab` 已停止并删除；`/tmp/vm360.ppm` 已清理。
- VM 100 内存配置已恢复为 8196，保持 `stopped`；原快照 `yuans` 未改动。
- 本地 Wrangler 预览服务全部停止。
- 仓库代码与 Phase 0 竖切保持不变；恢复时先确认 VM 100 能正常启动，再考虑从快照克隆。
