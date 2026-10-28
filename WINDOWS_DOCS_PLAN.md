# Windows 文档站开发方案 v1.0

> 单站双产品区 · 中英同步 · Windows 11 26H2 / LTSC / ARM64 / Server 2025
> 状态：8 项选型已确认；本版为红队复审后的收敛稿。核验日 **2026-10-27**。
> 基线：复用本仓库 Astro 7 + Starlight 0.42、pnpm workspace、`@fleet/docs-kit`、Pagefind、Cloudflare Pages、PVE 实验与证据分级。
> 初稿：[WINDOWS_DOCS_PLAN.md](WINDOWS_DOCS_PLAN.md)（v0.1，已被本版取代）。

---

## 0. 决策与结论

### 0.1 八项选型结果

| # | 问题 | 选择 | 直接影响 |
|---|---|---|---|
| 1 | 站点结构 | **单站两个产品区** | 一个域名、一个 Astro 站、一个 Pages 项目；`/windows/`、`/server/`、`/hardware/` 三区 |
| 2 | 语言 | **中英同步** | 英文为源、中文为译；v1 只开 `en`/`zh`；所有页面成对发布 |
| 3 | 首发支柱 | **初学者 + 故障 + 游戏 + 开发 + Server 基础**，另加 **AMD/Intel/NVIDIA/海光/摩尔线程专区** | 五条内容线 + 五个厂商 hub；必须分阶段，不能同时铺满 |
| 4 | 版本 | **Win11 26H2 + 25H2 + LTSC/IoT LTSC 2024 + Server 2025 + Windows on ARM** | 26H2 为主版本；ARM 是独立平台维度；Win10 只做迁移提示 |
| 5 | 实验 | **PVE VM + GPU 直通** | 一台宿主兼顾实验与游戏测量；测量标 `M-V`，需裸机校准 |
| 6 | 游戏立场 | **硬核调优派** | 设“Extreme Lab”轨；可逆/风险/禁用清单仍是硬约束 |
| 7 | 功能 | **症状索引 + 性能库 + DLL 查询器 + 配置生成器 + 兼容矩阵** | 五项全要，但分两期；MVP 只上前三项 |
| 8 | Server 定位 | **学生 / homelab 优先** | 以 PVE 可重建实验、评估版生命周期、AD/Hyper-V 入门为主线 |

### 0.2 关键结论

1. **单站不等于混在一起。** 用 `/windows/`、`/server/`、`/hardware/` 三个一级区，配产品切换器、按区过滤的侧边栏、搜索 facet；否则会回到“微软文档太多、看不清”的老问题。
2. **26H2 是当前主版本，不是 25H2。** 26H2 于 **2026-09-29** GA，build **26300.9711**；25H2（26200）转为上一版本；LTSC 2024 固定在 **26100**；Server 2025 同为 26100 分支但服务周期不同。
3. **首期不是 18 个页面，而是 18 个主题 / 36 页（中英各一）。** 中英同步后，内容成本约 ×1.8；MVP 现实周期 **12–14 周**，不是 6 周。6 周只能做 8 个主题的预览版。
4. **硬核调优可以写，但不能做成“一键脚本站”。** 采用 **Stable / Extreme Lab 双轨**：Extreme 页必须标注“实验机专用、不建议日常、可能影响更新/反作弊”，并提供快照回滚；永久关闭 Defender/更新、绕过激活/反作弊、DLL 下载站仍然是红线。
5. **GPU 直通是实验主力，不是万能测量机。** 直通能覆盖绝大多数 UI、驱动、调优、截图；但虚拟机可能被反作弊拦截，绝对 FPS 与裸机有差异。测量分 `M-V`（直通 VM）与 `M-P`（物理机），至少用 3 个参考改动做裸机校准。
6. **厂商专区必须分级。** NVIDIA/AMD/Intel 做 Tier A（驱动栈、调优、已知问题、测量）；海光/摩尔线程做 Tier B（官方驱动入口、兼容边界、社区证据），没有硬件就不写性能结论。海光不在微软官方认证处理器列表内，这一点要明说。
7. **五项功能不能同时上 MVP。** 症状索引、DLL 查询器、性能库是内容核心，先上；配置生成器、兼容矩阵依赖数据积累，放 Phase 2。
8. **Win10 迁移没入选，但这是当前最大的需求窗口。** ESU 已于 2026-10-13 结束；建议至少加 1 页“Win10 之后怎么办”，成本低、承接流量强。本版把它列为“强烈建议的 Phase 2 第 0 页”，不擅自扩进 MVP。

### 0.3 ADR

| ID | 决策 | 选择 |
|---|---|---|
| ADR-020 | 站点结构 | 单站三区：`/windows/`、`/server/`、`/hardware/`；共享壳，独立侧边栏与搜索 facet |
| ADR-021 | 语言 | `en` 为唯一翻译源，`zh` 全量配对；不做缺译 fallback；v1 只开两种语言 |
| ADR-022 | 版本矩阵 | 26H2 主、25H2 次、LTSC 2024 专题、Server 2025 主、ARM64 独立平台 |
| ADR-023 | 厂商专区 | Tier A：NVIDIA/AMD/Intel；Tier B：海光/摩尔线程；Tier 由官方支持与硬件可得性决定 |
| ADR-024 | 实验室 | PVE + VFIO GPU 直通；快照先行；测量标 `M-V`/`M-P` |
| ADR-025 | 调优内容 | Stable / Extreme 双轨；Extreme 仅实验机；统一 Tweak Ledger |
| ADR-026 | 功能分期 | MVP：症状索引、DLL 查询器、性能库；Phase 2：配置生成器、兼容矩阵 |
| ADR-027 | URL | 英文源 `/en/...`，中文 `/zh/...`；根 `/` 301 到 `/en/`；slug 用英文 |
| ADR-028 | 证据 | E1/E2/E3 + `M-V`/`M-P`；无原始数据不写百分比 |
| ADR-029 | 编辑红线 | 不发行镜像/密钥/激活工具；不做 DLL 下载；不规避反作弊/DRM；不永久关闭安全更新 |

---

## 1. 研究更新（2026-10-27）

### 1.1 版本事实（已修正初稿的 25H2 基线）

| 事实 | 数值 | 来源 |
|---|---|---|
| Windows 11 **26H2** | GA **2026-09-29**，build **26300.9711**（2026-10 更新）；家庭/专业支持至 **2028-10-10**，企业/教育至 **2029-10-09** | [Microsoft：Windows 11 release information](https://learn.microsoft.com/en-us/windows/release-health/windows11-release-information) |
| Windows 11 25H2 | build **26200**，GA 2025-09-30；家庭/专业至 **2027-10-12**，企业至 **2028-10-10** | [Microsoft：受支持的客户端版本](https://learn.microsoft.com/en-us/windows/release-health/supported-versions-windows-client) |
| Windows 11 LTSC 2024 | build **26100**，GA **2024-10-01**，支持至 **2029-10-09** | 同上 |
| Windows 11 ARM64 | 官方 ARM64 ISO 可下载；Snapdragon X 系列；Prism 支持 x64 与 AVX/AVX2 | [Microsoft Q&A：ARM64 ISO](https://learn.microsoft.com/en-us/answers/questions/5619305/windows-11-enterprise-for-arm-based-pc) |
| Windows Server 2025 | LTSC，GA **2024-11-01**；主流至 **2029-11-13**，扩展至 **2034-11-14**；2026-10 build **26100.33650** | [Microsoft：Server 发行信息](https://learn.microsoft.com/en-us/windows-server/get-started/windows-server-release-info) |
| Server 2022 / 2019 / 2016 | 扩展支持至 **2031-10-14 / 2029-01-09 / 2027-01-12** | 同上 |
| Win11 硬件门槛 | UEFI + Secure Boot、TPM 2.0、4 GB、64 GB | [Microsoft：Windows 11 要求](https://learn.microsoft.com/en-us/windows/whats-new/windows-11-requirements) |
| 评估版 | Win11 Enterprise **90 天**（非生产）；Server 2025 **180 天** | [Evaluation Center](https://www.microsoft.com/en-us/evalcenter/) |
| PVE VirtIO | **0.1.271 推荐**；0.1.285 在 Server 2025 IO 密集场景有读错误；0.1.302 测试中 | [Proxmox Wiki](https://pve.proxmox.com/wiki/Windows_VirtIO_Drivers) |
| 海光 | 微软官方支持处理器列表为 Intel/AMD；**未对海光认证/优化**，可能出现驱动与部署问题 | [Microsoft Q&A：海光与 Windows Server](https://learn.microsoft.com/zh-cn/answers/questions/5684250/windows-server-hygon(-)-x86cpu) |
| 摩尔线程 | MTT S80/S70 有官方 Windows 驱动与 PES 控制中心；S80 驱动 **v350.160.1**（2026-10-20） | [摩尔线程驱动下载](https://www.mthreads.com/pes/drivers/driver-info?productType=DESKTOP&productModel=DESKTOP_MTT_S80&osVersion=MTT_S80_WINDOWS_10) |
| 反作弊与 VM | 部分反作弊会检测并阻止虚拟机；按游戏/按厂商策略不同 | [Microsoft Q&A：GPU 直通与反作弊](https://learn.microsoft.com/en-us/answers/questions/1530705/hyper-v-data-security-kernel-access-programs) |

**版本策略**：

- 26H2 是主叙事；25H2 只写差异与“还没升”的决策页；LTSC 2024 单独成栏（许可、获取渠道、适用场景），不把它写成“更快的 Windows”。
- ARM64 不是“另一个版本”，而是平台分支：安装介质、驱动、模拟层、游戏/开发兼容性都要单独讲。
- Server 2025 为主线；2022 只做差异；2016/2019 只做迁移决策，不写新部署教程。

### 1.2 需求信号（autocomplete，采样 2026-10-27）

| 种子 | 补全（节选） | 内容含义 |
|---|---|---|
| `windows 11 卡顿` | 24H2 卡顿、25H2 卡顿 | 26H2 发布后会出现“26H2 卡顿”，需要版本化诊断模板 |
| `内存完整性` | 打不开、关闭、怎么关、是什么 | 安全 vs 性能的决策页 + 可逆操作 |
| `windows 11 优化` | 优化工具、优化软体、优化大师、github | 工具评测 + “哪些没用” |
| `windows 11 精简` | 精简版、精简工具、精简版下载 | 风险解释 + LTSC/评估版替代 |
| `0xc000007b` | win11、修复、游戏、apex、bsod、download | 运行库/位数/依赖；明确反对 DLL 下载 |
| `wsl2 安装` | 安装到 D 盘、docker、ubuntu、codex、claude code | 开发者入口；磁盘与工具链是痛点 |
| `windows server 2025 安装` | 教学、docker、AMD 显卡驱动、安装失败、很久、iis、U 盘、PVE、VMware | Server 安装 + PVE + 驱动 |
| `windows 11 arm` | arm64 iso、下载、精简版、激活 | ARM 安装/兼容性是独立需求 |
| `海光 windows` | 驱动、cpu、安装 windows、3350 | 海光兼容性是真实长尾 |
| `摩尔线程 驱动` | 驱动 | 国产 GPU 驱动入口需求 |

**边界**：autocomplete 只证明“有人这样搜”，不证明搜索量；DataForSEO MCP 当前断开、密码未配置，本期不做搜索量排序。正式选题前补关键词工具与 SERP 样本。

### 1.3 竞争格局（编辑判断）

| 类型 | 代表 | 强项 | 空档 |
|---|---|---|---|
| 官方参考 | Microsoft Learn | 权威、生命周期、角色齐全 | 任务导向弱、版本混排、故障分散、无“怎么退” |
| 论坛 | ElevenForum（约 2.7k 教程帖）、TenForums | 步骤细、社区校验 | 英文为主、结构松、无证据分级 |
| 商业教程 | windowsmode、pureinfotech、How-To Geek、Windows Central | SEO 强、更新快 | 单篇/新闻驱动、版本标注不稳、部分带联盟利益 |
| 中文内容 | 系统之家、太平洋、知乎、B 站 | 本地软件生态、中文 | 广告/捆绑、少实测、DLL/激活风险高 |
| 优化工具/镜像 | WinUtil、AtlasOS、ReviOS、tiny11 | 一键、传播强 | 可逆性差、更新/Defender 风险、缺可复现数据 |
| 厂商专区 | 各家官网/论坛 | 驱动权威 | 缺少跨厂商对比、Windows 版本适配、故障路径 |

**结论**：单站三区打的是“从症状到修复、从驱动到调优、从实验到生产”的连续路径；不跟 Learn 拼参考覆盖，不跟论坛拼帖子数量。

### 1.4 研究边界

- 无搜索量、SERP 排名、点击率；竞品数量来自公开页面/存档，未逐篇审计。
- 26H2 刚发布，已知问题与驱动兼容性会快速变化；发布页必须带 build 与核验日。
- 海光/摩尔线程的结论以官方驱动页与公开兼容性为主；没有硬件就不做 E2/M。
- 所有 Windows 行为尚未在本站实验室复现；Phase 0 先建模板。

---

## 2. 红队复审（Review）

> 目的：先证明这个方案会怎么失败，再决定怎么改。以下 10 条按严重度排序。

### R1（高）范围爆炸：五支柱 × 双语 × 五厂商 × 五功能 × 硬核调优

- **问题**：任何一项单拎出来都能吃掉 6 周；全部同时上，结果会是“每区 3 篇、每篇半成品”。
- **修正**：MVP 锁 **18 个主题 / 36 页 / 12–14 周**；厂商专区先做 1 个总览 + 5 个 hub（Tier A 深、Tier B 浅）；功能只上三项；Extreme 调优只做 2 篇样板。
- **不做什么**：不在 MVP 做配置生成器、兼容矩阵、Win10 迁移全集、Server 企业角色。

### R2（高）单站双产品区会重新变成“太多”

- **问题**：一个侧边栏塞 100+ 页，读者仍然迷路；Windows 读者被 AD DS 干扰，Server 读者被游戏调优干扰。
- **修正**：一级区物理隔离；产品切换器；**按路由过滤的侧边栏**（覆盖 `Sidebar.astro`）；搜索按 `product` facet 过滤；两个独立落地页；跨区只做“意图不同”的互链。
- **验收**：从 `/windows/` 首页到任意 Windows 页 ≤2 次点击；侧边栏不出现另一区条目；搜索默认当前区、可切“全部”。

### R3（高）硬核调优与信任定位冲突

- **问题**：硬核内容流量大，但最容易变成“注册表一键包/精简镜像/关 Defender”，一旦用户丢数据或被盗，站点信誉归零。
- **修正**：**双轨**。Stable 轨：可测、可回滚、默认推荐；Extreme 轨：实验机专用、逐项说明、必须快照、明确“不建议日常”。统一 Tweak Ledger；每条有机制、副作用、回滚、build、硬件、原始数据。
- **红线**：永久关闭 Defender/更新/防火墙；绕过激活/DRM/反作弊；DLL 下载；来源不明的精简镜像；未经验证的“FPS 解锁”。
- **加分**：发布“安慰剂清单”（测了没用的改动），这是硬核内容里最稀缺的信任资产。

### R4（高）GPU 直通测量的有效性

- **问题**：直通 VM 的 CPU 调度、内存、PCIe、显示路径与裸机不同；部分反作弊直接拒绝 VM；绝对 FPS 不能当裸机结论。
- **修正**：测量分 `M-V`/`M-P`；至少 3 个参考改动做裸机对照；页面写明“直通 VM，绝对帧率仅供同环境对比”；维护“可在 VM 运行的游戏列表”；被反作弊拦截的游戏改用裸机或明确不测。
- **验收**：任何百分比都附环境、工具、运行次数、原始 CSV；没有裸机对照就不写“提升 X%”。

### R5（高）中英同步的成本被低估

- **问题**：18 个主题变 36 页；翻译不是“顺手”，技术页翻译 + 术语一致性约占总工时 30%。
- **修正**：MVP 按 36 页排期；建立 Windows 中文术语表（设置/控制面板/设备管理器/内存完整性/虚拟机监控程序等，对齐微软官方 UI）；英文源变更即 `sourceHash` 失效；翻译中的页放 `content/translations/zh/`，不生成 fallback。
- **取舍**：如果 12 周必须缩，缩厂商 Tier B 与 Extreme 样板，不缩双语配对规则（否则 URL/SEO 会乱）。

### R6（中）26H2 太新，内容会快速过期

- **问题**：26H2 2026-09-29 才 GA，驱动/游戏/企业功能仍在变；今天写的“已知问题”下个月可能失效。
- **修正**：所有页面钉 build（26300.x）；建“26H2 已知问题”跟踪页；30 天复核高频页（安装/游戏/驱动），90 天复核一般页；驱动版本单独记录。
- **验收**：`lastVerifiedAt` 超期构建告警；页面显示 build 与驱动版本。

### R7（中）Win10 迁移缺席

- **问题**：ESU 2026-10-13 结束，Win10 用户正在做“升/换/继续用”的决定；完全不写会把最大的一波搜索让给竞品。
- **修正**：不擅自扩 MVP；在 Phase 2 第 0 页加 **1 页**“Win10 之后：升级、 LTSC、换机、继续用的代价”，链到 26H2 安装与硬件要求。成本 6–8 小时，收益高。

### R8（中）ARM 内容依赖硬件

- **问题**：没有 Snapdragon X 设备，ARM 页只能 E1；QEMU 模拟 ARM64 太慢，不适合截图/游戏。
- **修正**：Phase 0 确认是否有 ARM64 设备/云实例；没有就只做“购买决策 + 兼容性 + 官方 ISO/驱动入口”，明确标 E1，不伪造实测。
- **加分**：ARM 的“x86 游戏能不能跑”是高频问题，可用社区兼容列表 + 官方 Prism 说明，不写“全能模拟”。

### R9（中）海光/摩尔线程的官方支持边界

- **问题**：海光不在微软认证列表，Windows Server 可能出现驱动/部署问题；摩尔线程驱动在更新，但游戏兼容性有限。写成“支持”会误导。
- **修正**：Tier B；页面首段写“官方支持状态”；海光明确“非微软认证，以下为社区/厂商驱动路径”；摩尔线程链官方驱动页并标版本；没有硬件不做性能结论。

### R10（中）五项功能的维护成本

- **问题**：DLL 查询器要维护依赖库；性能库要持续测量；兼容矩阵要持续更新；配置生成器要测试每种组合。五项全上，维护会压垮内容。
- **修正**：MVP 三项（症状索引、DLL 查询器、性能库）；Phase 2 再加配置生成器、兼容矩阵；每项设 owner、数据 schema、过期规则。
- **验收**：功能页有“数据最后更新”与“缺数据”状态，不假装完整。

### 复审后的五条原则

1. **先窄后宽**：18 主题、36 页、12–14 周；每区都有闭环，不求全覆盖。
2. **隔离优先**：URL、侧边栏、搜索、落地页四处隔离；跨区只互链不混排。
3. **数据说话**：没有 `M` 数据不写百分比；没有 E2 不写“已验证”。
4. **可逆优先**：任何 R2/R3 改动先快照；Extreme 轨默认“实验机专用”。
5. **官方边界**：海光/ARM/评估版/许可先写“官方支持到什么程度”，再写“我们怎么做”。

---

## 3. 定位与信息架构

### 3.1 定位

> **Windows 与 Windows Server 的任务文档：按版本、按症状、按硬件，告诉你做完怎么确认、坏了怎么退。**

- 对初学者：从“这是什么版本”到“干净装完、能用、能恢复”。
- 对玩家：从“感觉卡”到“测出来、改一项、能回滚”；硬核调优有，但不忽悠。
- 对开发者：从“装 WSL2”到“可复现、可迁移、不污染 C 盘”。
- 对 homelab：从“PVE 上装 Server”到“AD/DNS/文件服务能重建”。
- 对硬件用户：AMD/Intel/NVIDIA/海光/摩尔线程的驱动、兼容、调优入口。

### 3.2 三区结构

```
/                      产品入口（三区 + 场景）
/en/windows/...        客户端：起步、安装、系统、游戏、开发、安全、网络、故障
/en/server/...         服务器：起步、身份、虚拟化、存储、应用、安全、故障、实验室
/en/hardware/...       厂商：overview、nvidia、amd、intel、hygon、mthreads
/en/lab/...            方法、测试记录、测量库、PVE 配方
/en/about/...          编辑政策、许可、商标、纠错、作者
/zh/...                同上，中文
```

- 根 `/` 301 到 `/en/`；`/en/`、`/zh/` 200。
- 产品切换器固定在 header：Windows / Server / Hardware。
- 侧边栏按当前区过滤（自定义 `Sidebar.astro`）；移动端同一逻辑。
- 搜索默认当前区，可切“全部”；结果卡显示产品标签。
- 跨区互链只出现在“相关但意图不同”的位置：如 `/windows/dev/hyper-v` → `/server/virtualization/hyper-v`，不复制正文。

### 3.3 Windows 区（8 栏）

| 栏目 | 内容 | MVP |
|---|---|---|
| 起步 | 版本/许可、26H2 vs 25H2 vs LTSC、ARM64、开荒 | 3 |
| 安装 | 干净安装、U 盘、分区、账户、驱动注入 | 1 |
| 系统 | 驱动、存储、电源/温度、外设 | 0（Phase 2） |
| 游戏与性能 | 测量方法、内存完整性、HAGS/VRR、Extreme Lab、 placebo | 2 |
| 开发 | WSL2、Terminal/PowerShell 7、winget、Dev Drive、工具链 | 1 |
| 安全 | Defender、BitLocker、账户/UAC、更新 | 0（Phase 2） |
| 网络 | DNS/代理、SMB、VPN | 0（Phase 2） |
| 故障 | DLL/运行库、0xc000007b、蓝屏、更新失败、C 盘满 | 1 |

### 3.4 Server 区（8 栏）

| 栏目 | 内容 | MVP |
|---|---|---|
| 起步 | 版本/许可、2025 安装、Core vs 桌面、sconfig、评估版 | 2 |
| 身份 | AD DS、DNS、DHCP、GPO、LAPS | 1 |
| 虚拟化 | Hyper-V、模板、检查点、嵌套 | 0（Phase 2） |
| 存储 | NTFS 权限、SMB、配额、Storage Spaces | 1 |
| 应用 | IIS、RDS、WSUS、备份、监控 | 0（Phase 2） |
| 安全 | 基线、Defender、补丁、审计 | 0（Phase 2） |
| 故障 | 启动、AD 复制、DNS、GPO、性能 | 0（Phase 2） |
| 实验室 | PVE 配方、重建、快照、到期 | 0（与 `/lab/` 共用） |

### 3.5 硬件专区（5 厂商 + 总览）

| 厂商 | 层级 | 内容 | 数据要求 |
|---|---|---|---|
| NVIDIA | A | 驱动栈、NVIDIA App/Inspector、Reflex、DLSS、MSI 模式、服务取舍 | 有卡则 M-V/M-P |
| AMD | A | Adrenalin、芯片组、Ryzen 电源/CPPC、Anti-Lag、SAM | 有卡则 M-V/M-P |
| Intel | A | Arc/Core Ultra 驱动、XeSS、ReBAR、HAGS | 有卡则 M-V/M-P |
| 海光 | B | 官方支持边界、芯片组/显卡驱动、Windows 安装注意 | 无硬件只 E1 |
| 摩尔线程 | B | MTT S80/S70 驱动、PES、游戏兼容 | 无硬件只 E1 |

总览页做“厂商 × 平台 × 官方支持 × 驱动入口 × 已知问题”的对比表；这是长尾流量入口，也是与普通教程站的差异。

### 3.6 首页场景入口

- “刚装好 26H2，先做这 6 件事”
- “游戏帧数不低，但就是卡/手感差”
- “缺 dll / 0xc000007b”
- “WSL2 装到 D 盘，且不污染 C 盘”
- “ARM 笔记本能不能买/能不能打游戏”
- “PVE 上装 Server 2025，做一套能重建的实验环境”
- “我的 NVIDIA/AMD/Intel/海光/摩尔线程驱动到底该装哪个”

---

## 4. 内容模型

### 4.1 frontmatter

```ts
base: {
  contentId, locale, translationGroup, status, lastVerifiedAt,
  sources[], aliases[], symptoms[], testedBuilds[], edition?, arch?
}
pageType:
  | 'concept'      // 版本、许可、机制
  | 'task'         // 安装、配置、迁移
  | 'tweak'        // 单个可逆改动
  | 'method'       // 测量方法
  | 'troubleshoot' // 症状 → 根因 → 修复
  | 'lab'          // PVE/直通配方
  | 'role'         // Server 角色
  | 'vendor'       // 厂商专区
  | 'platform'     // ARM64/x64 平台
```

类型专属必填：

- `tweak`：`track: stable|extreme`、`mechanism`、`riskLevel`、`reversible`、`rollback`、`sideEffects`、`measured?`。
- `troubleshoot`：`errorCodes[]`、`dllNames[]`、`affectedBuilds[]`、`rootCauses[]`、`fixOrder[]`。
- `vendor`：`vendor`、`tier: A|B`、`officialSupport`、`driverStack[]`、`knownIssues[]`、`platforms[]`。
- `lab`：`host`、`vmConfig`、`gpuPassthrough`、`isoSource`、`virtioVersion`、`snapshot`、`expiresAt`。
- `platform`：`arch: x64|arm64`、`emulation`、`appCompat`、`gameCompat`。

### 4.2 证据与风险

| 级别 | 含义 | 允许表述 |
|---|---|---|
| E1 | 官方文档/规格，未在站内执行 | “微软文档如此描述” |
| E2 | PVE 模板复现 | “在 26H2（26300.x）PVE 模板中复现” |
| E3 | 物理机/第二宿主复现 | “在××硬件、××驱动下验证” |
| M-V | 直通 VM 测量，有原始数据 | “直通 VM 内，5×60s，1% low 从×到×” |
| M-P | 物理机测量，有原始数据 | “裸机，5×60s，1% low 从×到×” |

风险：R0 只读；R1 可逆设置；R2 系统级（服务/注册表/驱动/分区）；R3 破坏性（重装/BIOS/BitLocker）。R2/R3 先快照，Extreme 轨默认 R2+。

### 4.3 Tweak Ledger（统一账本）

```json
{
  "id": "memory-integrity-off",
  "track": "stable",
  "scope": "security",
  "mechanism": "关闭 HVCI/VBS，减少内核完整性检查与虚拟化开销",
  "builds": ["26300.9711"],
  "hardware": ["7800X3D", "RTX 4070", "driver 581.xx"],
  "measured": { "metric": "1% low", "before": 118, "after": 127, "unit": "fps", "runs": 5, "mode": "M-V" },
  "sideEffects": ["内核攻击面扩大", "部分反作弊/企业策略要求开启"],
  "risk": "R2",
  "reversible": true,
  "rollback": "设置 → 隐私和安全性 → Windows 安全中心 → 设备安全性 → 内核隔离 → 内存完整性 → 开",
  "sources": ["https://learn.microsoft.com/..."],
  "verdict": "仅在明确风险且有恢复手段时临时关闭；不建议长期关闭"
}
```

规则：

- 无 `measured` 只能写机制，不写百分比。
- Stable 与 Extreme 分开展示；Extreme 页顶部固定警示条。
- 同一改动跨硬件/游戏分列，不给“平均提升”掩盖差异。
- 第三方工具（WinUtil/AtlasOS/ReviOS）只做评测：固定版本/提交、改动清单、还原、更新/Defender 影响。
- 维护“安慰剂/无效改动”清单：测了没用、或只有心理作用的改动。

### 4.4 组件

| 组件 | 作用 | 备注 |
|---|---|---|
| `BuildCard` | build/edition/arch/许可/核验日 | 参考现有 `EnvCard` |
| `RiskBadge` | R0–R3 + Stable/Extreme | 颜色 + tooltip |
| `EvidenceBadge` | E1/E2/E3/M-V/M-P | 复用并扩展 `TestRecord` |
| `Step` | 设置/终端/PVE/物理机/VM + 预期 | 扩展执行位置 |
| `TweakLedger` | 筛选 + 回滚 + 数据 | 新建，核心 |
| `BeforeAfter` | 前后对比 + 数据来源 | 新建 |
| `SymptomFinder` | 错误码/DLL/症状筛选 | 客户端 JSON |
| `VendorCard` | 厂商/层级/官方支持/驱动 | 新建 |
| `LabCard` | PVE/直通/快照/到期 | 新建 |
| `CommandBlock` | 复制 + 管理员标识 + 预期输出 | 包装 Expressive Code |
| `Figure` | 截图 + 标注 + 脱敏 | 复用 |

单站不抽 `docs-ui`；组件留在站内，等第二站出现再抽。router-homes 的组件只作参考，不直接跨站 import。

### 4.5 写作模板（8 段）

1. 完成后你能确认什么（可观察结果）。
2. 适用环境（build、edition、arch、硬件/驱动、VM/裸机）。
3. 这件事改了什么（机制、影响面、安全/更新代价）。
4. 动手前（快照/还原点、备份、管理员权限、回滚入口）。
5. 最小步骤（执行位置 + 预期结果）。
6. 验证（命令、事件查看器、基准、重启后行为）。
7. 失败与回滚（错误原文、最小恢复、何时必须重装）。
8. 来源与实测（官方链接、配方、原始数据、核验日、限制）。

### 4.6 编辑红线

- 只链官方 ISO/评估版/媒体创建工具；不托管镜像、不提供密钥、不写“永久激活”。
- 不做 DLL 下载；只解释依赖、官方运行库、`sfc`/`DISM`、位数。
- 不提供绕过激活/DRM/反作弊、规避硬件检查的步骤。
- 不永久关闭 Defender/更新/防火墙；不推荐来源不明的精简镜像。
- 商标声明：Microsoft/Windows/Windows Server/NVIDIA/AMD/Intel/海光/摩尔线程为各权利人商标；不使用其 Logo 作为站点标识；不暗示背书。
- AI 只用于草稿/翻译/结构化；事实、命令、截图、测量人工复核；页面记录复核人。

### 4.7 中文术语

- 建 `docs/i18n/glossary/zh-windows.json`：设置、控制面板、设备管理器、内存完整性、虚拟机监控程序、存储空间、域控制器、组策略、评估版、干净安装等。
- 对齐微软官方 zh-CN UI 用词；不确定的保留英文并在首次出现加括号。
- 不翻译：命令、路径、注册表键、服务名、驱动版本、组件名（除非微软有官方译名）。
- 英文源变更 → `sourceHash` 失效 → 同批重译并 `pnpm i18n stamp zh`。

---

## 5. 技术架构

### 5.1 Monorepo

```
sites/windows-homes/                 # 新站（id: windows-homes）
├─ astro.config.ts
├─ site.meta.ts                      # 三区 sidebar + i18n 词典
├─ src/content/docs/{en,zh}/
│  ├─ windows/...
│  ├─ server/...
│  └─ hardware/...
├─ src/components/                   # 站内组件
├─ src/pages/                        # 产品入口/症状索引/404
└─ public/
packages/docs-kit/                   # 配置工厂（不改或小改）
content/
├─ drafts/windows-homes/
├─ translations/zh/
├─ measurements/                     # 原始 CSV/JSON + 硬件清单
└─ labs/                             # PVE 配方、autounattend、sysprep
fleet.config.json                    # +1 site
```

`fleet.config.json`：

```json
{
  "id": "windows-homes",
  "domain": "windows.homes",
  "title": "Windows.Homes",
  "description": "Windows 11 与 Windows Server 的任务文档：安装、游戏、开发、故障与实验室",
  "defaultLocale": "en",
  "locales": ["en", "zh"],
  "audience": "Windows 初学者、玩家、开发者、homelab 学生",
  "angle": "按版本与证据组织的 Windows 任务文档",
  "minPages": 4,
  "approvalMode": "solo",
  "theme": "windows",
  "deploy": { "enabled": false, "project": "windows-homes", "domainStatus": "unbound" }
}
```

> 域名 `windows.homes` 当前无 DNS 记录，但**无 DNS ≠ 未注册**；Phase 0 第一件事是在注册商核验。备选：`pc.homes`、`winlab.homes`。`win.homes`、`win11.homes` 已有解析，默认不用。

### 5.2 三区隔离的实现

| 层 | 做法 |
|---|---|
| URL | `/en/windows/`、`/en/server/`、`/en/hardware/`；slug 英文 |
| 侧边栏 | 覆盖 `Sidebar.astro`，按 `Astro.locals.starlightRoute.id` 前缀选 `site.meta.ts` 中的对应数组 |
| 产品切换 | Header 三选一；当前区高亮；切换落到各区首页 |
| 搜索 | Pagefind `product` filter；默认当前区，可切“全部” |
| 落地页 | 三区各有独立首页与场景入口 |
| 互链 | 只在“相关但意图不同”处出现；不复制正文 |
| canonical | 自指；不跨区 canonical |

`Sidebar.astro` 覆盖是本期最值得做的工程项：否则单站会退化成“大杂烩”。

### 5.3 搜索

- Pagefind extended + 中文分词；锁定版本。
- 注入 `<meta data-pagefind-filter="product" content="windows|server|hardware">`（通过 `Head.astro` 覆盖按路由生成）。
- 查询扩展：`蓝屏 → BSOD`、`内存完整性 → HVCI/VBS`、`缺dll → VC++ 运行库`、`0xc000007b → 位数/依赖`、`海光 → Hygon`、`摩尔线程 → MTT`。
- 每语言 40 条查询契约；阈值沿用：40/40 非空、首屏语种正确、别名 Top1、预期 URL Top3 ≥95%。
- `SymptomFinder` 用构建期 JSON，不引入后端。

### 5.4 主题

- Fluent 的克制版：中性灰、单一强调蓝、8pt 网格、密排表格、状态色只用于风险/证据。
- 字体：Geist / Geist Mono；中文系统栈（Noto Sans SC / Microsoft YaHei）。
- 首屏搜索优先（`Ctrl/⌘+K`）+ 场景卡；无轮播、无大图 hero。
- 阅读页：右侧 TOC + 粘性“适用版本”条 + 复制命令 + 风险徽标。
- 可访问性 WCAG AA；深浅色对比 ≥4.5；`prefers-reduced-motion`。
- 静态 Astro、默认零 JS；搜索/筛选按需加载；图片 WebP/AVIF；LCP <2.0s（4G）。

### 5.5 部署

- 单 Pages 项目 `windows-homes`；域名六态：`unbound → placeholder-deployed → binding → verified → live → redirected-hosts`。
- 首次生产只发 noindex 占位；绑定后验 TLS/apex/www/根 301/404/`x-robots-tag`。
- 主机归一化复用 `_worker.js`：`www`、`pages.dev`、hash 别名 301 到 apex；preview 保持 noindex。
- 预览 canonical 用生产路径；预览产物不直接上生产。

### 5.6 校验与门禁

- 现有 `scripts/validate.ts` 支持任意 `defaultLocale` 与全 locale 配对；新增：
  - `scripts/checks/windows.ts`：build/edition/arch、Tweak Ledger、vendor tier、lab 到期、测量引用。
  - `scripts/checks/facets.ts`：每页 `product` 元数据存在且与路径一致。
  - `scripts/checks/queries.ts`：中英各 40 条。
- `pnpm check` 扩展为：validate → astro check → build → i18n → windows checks → facets → queries。

### 5.7 工程估算（1 人）

| 工作包 | 人日 |
|---|---:|
| 站点脚手架 + 主题 + 产品入口 | 5–6 |
| Sidebar 覆盖 + 搜索 facet + 症状索引 | 5–6 |
| 组件（8 个）+ Tweak Ledger + DLL 查询器 | 7–9 |
| 性能库 + 数据 schema + 图表 | 4–5 |
| PVE/GPU 直通模板 + 截图管线 | 5–7 |
| 校验脚本 + 部署/域名/回滚 | 4–5 |
| **合计** | **30–38** |

---

## 6. 实验室

### 6.1 PVE + GPU 直通

- 宿主：现有 PVE；Windows 实验用独立 bridge + NAT/隔离，禁止桥到生产网。
- IOMMU/VFIO：GPU + 对应 USB 控制器直通；q35/OVMF/vTPM 2.0；VirtIO SCSI single + VirtIO 网卡；QEMU Guest Agent。
- 显示：物理显示器直连 GPU，或 Looking Glass；USB 键鼠直通；音频走 HDMI/USB。
- 快照：装完驱动、每次 Extreme 改动前、每个实验前；记录 snapshot 名。
- 测量：CapFrameX（PresentMon 2.x）、LatencyMon、HWiNFO；5×60s，中位数 + 1% low/P99；原始 CSV 入库。
- 校准：至少 3 个参考改动做裸机对照（`M-P`），其余标 `M-V`；页面写明“直通 VM，绝对帧率仅供同环境对比”。
- 反作弊：维护“可在 VM 运行/会被拦截”的游戏列表；被拦截的改用裸机或明确不测。

### 6.2 模板

| 模板 | 说明 |
|---|---|
| Win11 26H2 x64 | build 26300.x；q35/OVMF/vTPM/Secure Boot；VirtIO 0.1.271；GPU 直通变体 |
| Win11 25H2 x64 | 只做差异/回滚对照；build 26200 |
| Win11 LTSC 2024 | build 26100；许可/获取渠道单独说明；不做“精简版”推荐 |
| Win11 26H2 ARM64 | 需 Snapdragon X 设备或 ARM 云实例；没有则只做 E1 |
| Server 2025 Desktop/Core | 评估版 180 天；`expiresAt` 提醒；重建脚本 |

- `autounattend.xml` 只做区域/键盘/磁盘/账户；不预置“优化脚本”。
- `sysprep /generalize /oobe /shutdown` 后转模板；记录首次启动与磁盘占用。
- 不绕过 TPM/Secure Boot；如写“不支持的硬件”，单独成页、标 R3、给风险与回滚。

### 6.3 截图

- 控制台：`qm monitor <vmid>` + `screendump` → PPM → 裁剪 → WebP。
- 桌面：RDP 1920×1080、100% 缩放；PowerShell `System.Drawing` 截屏或 `Win+Shift+S`。
- 统一浅色/深色；同一页不混用；每页 3–5 张；图注写“看什么”。
- 脱敏：用户名、邮箱、设备名、IP、MAC、产品 ID、密钥、订阅、真实域名。
- 截图记录对应 build/驱动；大版本更新后重截。

### 6.4 证据归档

- 每个 E2/M 结论对应：配方、VM 配置、ISO/驱动版本、原始数据、截图、日期。
- `contentRevision` 沿用现有哈希思路：页面 + claims + 证据清单 + 资产。
- 评估版到期、build 变更、驱动重大更新触发复核。

---

## 7. 范围与路线图

### 7.1 MVP：18 主题 / 36 页

| # | 区 | 主题 | slug | 类型 | 证据 |
|---|---|---|---|---|---|
| 1 | Windows | 26H2/25H2/LTSC/ARM 怎么选 | `windows/start/versions` | concept | E1 |
| 2 | Windows | 干净安装 26H2（UEFI/TPM/分区/账户） | `windows/install/clean` | task | E2 |
| 3 | Windows | 新机开荒 10 分钟 | `windows/start/first-hour` | task | E2 |
| 4 | Windows | Windows on ARM：Prism、应用、游戏、开发 | `windows/platform/arm64` | platform | E1 |
| 5 | Windows | 游戏测量：帧时间、1% low、延迟 | `windows/gaming/measure` | method | M-V/M-P |
| 6 | Windows | 内存完整性/VBS：安全换性能 | `windows/gaming/memory-integrity` | tweak | M-V |
| 7 | Windows | WSL2 + Dev Drive：装到 D 盘 | `windows/dev/wsl2` | task | E2 |
| 8 | Windows | DLL 缺失与 0xc000007b | `windows/fixes/dll-runtime` | troubleshoot | E2 |
| 9 | Server | 2025 版本与许可（Standard/Datacenter/CAL） | `server/start/editions-licensing` | concept | E1 |
| 10 | Server | PVE 上装 Server 2025 | `server/install/pve-2025` | lab | E2 |
| 11 | Server | AD DS + DNS 最小域 | `server/identity/ad-ds` | role | E2 |
| 12 | Server | 文件共享与 NTFS 权限 | `server/storage/file-share` | role | E2 |
| 13 | Hardware | 五厂商总览与驱动入口 | `hardware/overview` | vendor | E1 |
| 14 | Hardware | NVIDIA 驱动与调优 | `hardware/nvidia` | vendor | E1/M-V |
| 15 | Hardware | AMD 驱动与调优 | `hardware/amd` | vendor | E1/M-V |
| 16 | Hardware | Intel Arc/Core Ultra 驱动 | `hardware/intel` | vendor | E1/M-V |
| 17 | Hardware | 海光：官方边界与驱动路径 | `hardware/hygon` | vendor | E1 |
| 18 | Hardware | 摩尔线程：MTT 驱动与兼容 | `hardware/mthreads` | vendor | E1 |

> 36 页 = 18 主题 × 2 语言。每页都要有 `BuildCard`、来源、核验日；task/lab/role 要有 E2；tweak 要有数据或明确“未测”。

### 7.2 6 周预览版（可选）

只做 8 主题 / 16 页：1、2、3、5、6、8、9、10。目标不是覆盖，而是验证：

- 三区导航是否清楚；
- Tweak Ledger 是否能承载硬核内容；
- GPU 直通测量是否可信；
- 中英同步是否拖垮节奏。

### 7.3 12–14 周节奏

| 周 | 交付 | 门禁 |
|---|---|---|
| 1 | 域名/脚手架/主题/三区导航/`fleet.config` | 两语言构建通过；根 301 |
| 2 | Sidebar 覆盖/搜索 facet/组件/症状索引 schema | 三区侧边栏不串；搜索过滤正确 |
| 3 | PVE + GPU 直通模板；截图管线 | Win11/Server 模板可克隆；快照恢复 |
| 4 | 主题 1–4 | 每页 E1/E2；截图脱敏 |
| 5 | 主题 5–8 | 测量基线；Extreme 样板 1 篇 |
| 6 | 主题 9–12 | Server 最小闭环；评估版到期记录 |
| 7 | 主题 13–15 | Tier A 厂商页；驱动版本表 |
| 8 | 主题 16–18 | Tier B 边界；无硬件不写实测 |
| 9 | DLL 查询器/性能库/20 条查询 | 查询命中；数据可下载 |
| 10 | 40 条查询/移动端/可访问性 | Top3 ≥95%；AA |
| 11 | 部署/域名/占位/验收 | 六态；canonical/hreflang/404 |
| 12 | 缓冲 + 复盘 | 过期页/维护工时基线 |
| 13–14 | 缓冲（26H2 驱动/已知问题变化） | 不超过 2 周 |

### 7.4 单主题成本

| 类型 | 内容 | 翻译 | 合计 |
|---|---:|---:|---:|
| concept | 5–7h | 2h | 7–9h |
| task | 8–12h | 3h | 11–15h |
| tweak | 10–16h | 3h | 13–19h |
| troubleshoot | 8–12h | 3h | 11–15h |
| role/lab | 10–14h | 3h | 13–17h |
| vendor A | 8–10h | 3h | 11–13h |
| vendor B | 5–7h | 2h | 7–9h |

MVP 内容约 **210–260h**；工程 **240–300h**；合计 **450–560h**，按 40h/周约 **11–14 周**。

### 7.5 明确不做（v1）

- Win10 全集迁移（只做 1 页建议）；Server 2016/2019 新部署；企业级 AD/集群/证书/合规；混合云。
- 配置生成器、兼容矩阵（Phase 2）。
- 完整游戏库兼容矩阵（只做抽样 + 社区列表）。
- 硬件评测/开箱/跑分排行；不卖整机、不接硬件联盟。
- 反作弊规避、激活破解、DLL 下载、精简镜像分发。

---

## 8. 质量门禁

| 门 | 内容 | 失败 |
|---|---|---|
| G0 | schema、slug、locale、pageType、build/edition/arch、vendor tier | 构建失败 |
| G1 | 来源、证据、核验日、claims | 不发布 |
| G2 | 风险、回滚、Extreme 警示、快照 | R2/R3 退回 |
| G3 | 测量：硬件/驱动/工具/原始 CSV/`M-V`|`M-P` | 删除百分比 |
| G4 | MDX 安全、外链、商标/许可、截图脱敏 | 阻断 |
| G5 | 链接/锚点、canonical、hreflang、sitemap、404、根 301 | 阻断部署 |
| G6 | 40 查询、facet、移动端、语言切换 | 阻断部署 |
| G7 | 可信构建、digest、批准、域名状态 | 阻断生产 |
| G8 | GSC/Bing、零结果、维护工时 | 周报 |

**零容忍**：错误 canonical；缺译被索引；未发布页进 sitemap；无数据的“提升 X%”；DLL/ISO/密钥下载；未脱敏截图；海光/ARM 写成“官方支持”；永久关闭安全组件的教程。

---

## 9. 风险与合规

| 风险 | 影响 | 缓解 |
|---|---|---|
| 范围爆炸 | 每区半成品 | 18 主题 MVP；Phase 2 再加；6 周预览先验证 |
| 单站导航混 | 回到“太多” | 三区隔离 + Sidebar 覆盖 + 搜索 facet |
| 硬核调优事故 | 用户丢数据/被盗 | 双轨 + 快照 + 红线 + 安慰剂清单 |
| 直通测量失真 | 结论不可信 | `M-V` 标注 + 裸机校准 + 原始数据 |
| 反作弊拦截 | 游戏页无法复现 | VM 兼容列表；被拦改裸机/不测 |
| 26H2 过期 | 页面快速失效 | build 钉住 + 30/90 天复核 + 已知问题页 |
| 中英不同步 | hreflang/索引错误 | 全量配对；`sourceHash`；翻译中不入构建 |
| 海光/MT 误导 | 法律/信任 | Tier B；官方支持状态前置；无硬件不实测 |
| 评估版到期 | 实验中断 | `expiresAt` + 14 天提醒 + 重建 |
| 商标/许可 | 法律 | 评估版；不发行镜像/密钥；声明；不暗示背书 |
| 单域名故障 | 两区同时不可用 | Pages 回滚 + 占位产物 + 监控 |
| 功能维护 | 数据腐烂 | 三项 MVP；owner/过期规则；缺数据明示 |

---

## 10. SEO / GEO / 运营

### 10.1 查询簇

- 版本/安装：`windows 11 26h2 安装`、`26h2 卡顿`、`win11 ltsc 2024`、`windows 11 arm64 iso`、`arm 笔记本 游戏`。
- 游戏：`内存完整性 关闭 游戏`、`1% low 怎么看`、`hags 开关`、`0xc000007b apex`、`windows 11 硬核 调优`。
- 开发：`wsl2 安装到 d 盘`、`dev drive 有用吗`、`winget 源`、`windows 开发环境`。
- 故障：`dll 缺失`、`0xc000007b`、`蓝屏 代码`、`c 盘满`、`26h2 黑屏`。
- Server：`windows server 2025 安装`、`server core 转桌面`、`ad ds 搭建`、`server 许可`、`pve windows server 2025`。
- 厂商：`海光 windows 驱动`、`摩尔线程 s80 驱动`、`nvidia 驱动 清理`、`amd 芯片组驱动`。

### 10.2 模板

- Title：任务 + 版本/硬件 + 结果（例：`Windows 11 26H2 卡顿：先测帧时间，再决定改什么`）。
- 首段 2–3 句直接回答“能不能、怎么做、代价”。
- 决策表 + 步骤 + 验证 + 回滚 + 来源。
- Schema：`TechArticle` + `BreadcrumbList`；不依赖 FAQ/HowTo 富结果。
- 内链：症状 → 根因 → 修复 → 验证；同簇 3–5 条。
- 跨区互链只做意图不同的页面；不复制。
- 更新：`lastVerifiedAt` + build + changelog。

### 10.3 指标（90 天）

- 索引覆盖率（发布 ≥14 天）；canonical/hreflang 对数。
- 中英各 40 查询：非空、Top3、别名 Top1、零结果。
- GSC/Bing 点击/曝光，按区/意图分组。
- 维护工时/页、过期页比例、纠错响应。
- Extreme 页的跳出/停留/回滚点击（判断是否“看热闹”而非照做）。

### 10.4 分发

- 首发：站内互链 + GitHub（配方/数据）+ 少量高质量社区回答（Reddit r/Windows11、r/sysadmin、V2EX、知乎）。
- 视频：B 站/YouTube 做“测量/实验过程”，导回文档。
- 不买链接、不做目录站群、不接硬件联盟。

---

## 11. 选型记录与复审结论

| # | 选择 | 复审结论 |
|---|---|---|
| 1 | 单站两产品区 | **接受**，但必须做三区隔离；否则退回“太多” |
| 2 | 中英同步 | **接受**，工期按 36 页重算；翻译中不入构建 |
| 3 | 五支柱 + 五厂商 | **接受但分期**；MVP 18 主题；厂商 Tier A/B |
| 4 | 26H2/25H2/LTSC/Server 2025/ARM | **接受**；26H2 为主；ARM 需硬件，否则 E1 |
| 5 | PVE + GPU 直通 | **接受**；加裸机校准；`M-V` 标注；反作弊列表 |
| 6 | 硬核调优 | **有条件接受**；双轨 + 红线 + 快照；不做一键脚本 |
| 7 | 五项功能 | **分期接受**；MVP 三项，Phase 2 两项 |
| 8 | Server homelab | **接受**；企业角色/混合云延后 |

**我保留的三条反对意见**：

1. **Win10 迁移缺席是策略缺口**。ESU 刚结束，建议至少 1 页；不加会损失当前最大的一波“旧机怎么办”流量。
2. **海光/摩尔线程没有硬件就不要写“实测/优化”**。Tier B 的边界要写在页首，否则会伤害整站可信度。
3. **Extreme 调优不能成为默认推荐**。如果站点 80% 流量来自“一键优化”，品牌会被拉回“优化大师”赛道；Stable 轨必须是主路径，Extreme 是带警示的实验区。

---

## 12. 评审记录

- v0.1（2026-10-27）：首稿；完成版本/许可/PVE/竞品/需求信号核验；提出双站、Tweak Ledger、E1–E3+M、R0–R3。
- v1.0（2026-10-27）：8 项选型回答后重写；改为单站三区；修正 26H2 基线（26300.9711）；补 ARM64、LTSC 2024、海光/摩尔线程；加入红队复审 10 条；范围收敛为 18 主题/36 页/12–14 周；功能分两期；硬核调优双轨。
- 待办（Phase 0）：
  1. 核验 `windows.homes` 注册状态；定域名与品牌。
  2. 建 Win11 26H2 + Server 2025 模板；确认 GPU 直通与反作弊可用性。
  3. 确认是否有 Snapdragon X / 海光 / 摩尔线程硬件；没有则锁定 Tier B/E1。
  4. 建中文术语表与 `product` facet；跑 20 条查询基线。
  5. 决定是否加 Win10 迁移 1 页。
- **Phase 0 竖切已实施（2026-10-27）**：`sites/windows-homes/` 可构建；三区侧边栏隔离、ProductSwitcher、BuildCard/EvidenceBadge/RiskBadge/TweakLedger/VendorCard/Step、11 主题 × 2 语言样例、根 301、canonical/hreflang/sitemap 与 Pagefind 已验证。详见 [`docs/windows-phase-0.md`](docs/windows-phase-0.md)。
- Phase 0 剩余：域名注册核验、PVE/GPU 直通模板、搜索 facet UI、18 主题完整内容与部署。
- 内容路线图（2026-10-28）：用户选定 41 篇，分 5 阶段；Phase 1（1-5：26H2/25H2/LTSC/Arm64/选购）中英 10 页已完成，Phase 2（6-10、12-13：ISO/装前检查/启动盘/分区/驱动/迁移/双系统）中英 14 页已完成，Phase 3（14-19：账户/BitLocker/备份/隐私/Defender/回滚）中英 12 页已完成，Phase 4 的游戏/显示 8 篇（20-27，中英 16 页）与开发/虚拟化 6 篇（28-33，中英 12 页）已完成；Phase 5（35-40、48-50：故障修复与硬件，中英 18 页）已完成，用户选定的 41 个方向全部中英成对，站点 115 页，见 [`docs/content-roadmap-41.md`](docs/content-roadmap-41.md)。
- Server 托管路线图（2026-10-29）：用户选定 50 个方向 + HTTP/3 专题，共 51 篇；Phase 1 完成 11 篇 IIS（中英 22 页）；Phase 2 完成 7 篇（中英 14 页）：Nginx 安装、server blocks/反代、Nginx+PHP、TLS/HTTP2、Apache 遗留、Caddy、HTTP/3；Phase 3 完成 14 篇（中英 28 页）；Phase 4 完成 6 篇（中英 12 页）；Phase 6 完成 4 篇（中英 8 页）：PerfMon、健康检查、反代 HA、部署/DSC/容器。**Server 51 篇中英全部完成**（web 18 + runtimes 14 + tls 6 + security 9 + ops 4）；Phase 5 完成 9 篇（中英 18 页）：安全基线、响应头、WAF、认证、最小权限、上传安全、日志/SIEM、补丁/供应链、备份/IR：DNS/主机名、证书/win-acme、Schannel、HTTP2/压缩/缓存、反代头/路径、大文件/超时：多版本 PHP/Java/Node/Python、PHP 扩展/OPcache、Tomcat 多实例、Node 服务、Python WSGI、Java/Node 反代、ASP.NET Core、Go、多运行时共存、EOL：安装、站点/应用、应用池、绑定/SNI、URL Rewrite、ARR、PHP FastCGI、Node/Python HPH、日志/失败跟踪、请求限制、配置备份，IIS UI 在 VM 361 实测、标 E1，分 6 Phase：IIS 基础、Nginx/Apache/Caddy+HTTP/3、多版本运行时、TLS/流量、安全运维、可靠性与交付。路线图见 [`docs/server-hosting-roadmap-51.md`](docs/server-hosting-roadmap-51.md)。实验边界：PVE 当前无 Server 2025 ISO、可用 RAM 约 1GB；Phase 1 先用 VM 361（Windows 11 26H2）验证 IIS UI，Server 2025 专属行为待 VM 362 资源就绪后复测。
- 内容进度（2026-10-28）：26H2 ISO 已下载并校验 SHA-256；VM 361 完成 26H2 Pro 干净安装 E2（26300.9457，UEFI/Secure Boot/vTPM）；新增 `windows/install/clean`、`windows/start/first-hour`、`windows/dev/wsl2` 中英页（E2），以及 `windows/platform/arm64` 中英页（E1，含 OnArm.net 调研）；安装页含 `msinfo32`/`tpm.msc` 截图，WSL 页含 Dev Drive/WSL2 截图；26H2/LTSC 版本页升 E2；新增 `windows/gaming/memory-integrity` 中英页（E2/M-V，HVCI 开关 3 轮实测）；首页与 `windows`/`server`/`hardware` hub 按任务重做（hero、场景入口、实验室截图、文章类型徽章），first-hour 补首启 Settings → About 截图；中文 DLL 页补 LTSC 26100 修复前运行库缺失截图，侧边栏按 Start here / Install / Develop / Gaming / Troubleshoot / Platform 分组，E2 文章改为 lead 截图并 eager 加载；根路径增加语言入口。详见 [`docs/windows-lab.md`](docs/windows-lab.md)。
