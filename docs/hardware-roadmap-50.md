# 硬件专区 50 篇路线图（待选择）

状态：用户选定 46 篇（1-5、6-9、11-15、16-20、21-25、26-30、31-35、36、38、39、41-45、46、47、49、50），未选 10、37、40、48。

进度：**50/50 全部完成**（2026-10-29）。6 个 Phase、50 篇中英双语（100 页），硬件专区从 6 篇扩到 56 篇（55 篇内容 + hub）。

- Phase 1：1-9（buy 5 + cpu 4）
- Phase 2：11-20（ram 5 + storage 5）
- Phase 3：21-30（gpu 5 + display 5）
- Phase 4：31-36、38、39（laptop 5 + build 3）
- Phase 5：41-47、49、50（homelab 5 + diag 4）

- Phase 6（补齐）：10 芯片组与 PCIe 通道、37 机箱风道、40 固件更新、48 测量纪律（中英 8 页）

证据：48 篇 E1；`cpu/virtualization-flags` 与 `homelab/host-memory` 为 E2（后者含实验室宿主实测内存数据）。
现状：`/hardware/` 只有 6 篇（hub、厂商矩阵、RAM、SSD、NVIDIA、海光/摩尔线程），是整个站点最薄的产品区。
目标：把硬件专区做成「Windows 视角的硬件决策与诊断层」——不是跑分站，而是买前选型、买后验证、坏了取证。

## 一、先讲清楚证据约束（这决定哪些方向值得做）

本站证据模型是 E1 官方文档 / E2 固定 PVE 模板复现 / E3 物理机复现，测量再分 M-V（虚拟机）与 M-P（裸机）。

当前实验室是一台 PVE 宿主（16 核 / 31.2GB）+ 两台 Windows 11 虚拟机（VM 360 LTSC 2024、VM 361 Pro 26H2）。

- **可以做 E2 的**：Windows 内部行为——内存压缩与页面文件计数、存储池/ReFS、驱动安装与回滚 UI、设备管理器错误码、msinfo32/dxdiag 字段、电源计划、虚拟化开关、HVCI/WSL、PVE 宿主内存与 balloon 行为。
- **只能做 E1 的**：绝大多数硬件选型、接口规格、厂商驱动分支、固件与安全启动策略、RAID/ECC/IPMI 等服务器硬件行为。
- **需要真机才有 E3/M-P 的**：帧时间、温度、功耗、电池、显示器 HDR、扩展坞、网卡吞吐、XMP 稳定性、SMART 读数的可信性。

结论：50 篇里约 **32 篇是 E1 决策/诊断页**（可靠、可维护、SEO 强），约 **12 篇能吃 E2**（有真实数据/截图），约 **6 篇要等你投入真机才不虚**。凡是需要真机的，我在表里标了 `E3 待真机`——不标就是我能独立交付的。

本专区不做的事：不发布没有测试环境的 FPS/温度/功耗数字；不写"某型号一定翻车"这类无法复现的结论。

## 二、50 个方向

标记说明：★ = 高搜索价值；类型取 `concept/task/checklist/method/troubleshoot/vendor`；证据 = 我能给到的最高等级；截图 = 值得配图的量（S 少 / M 中 / L 多）。

### A. 选型与预算（`hardware/buy/`）

| # | 标题 | slug | 类型 | 证据 | 截图 | SEO |
|---|---|---|---|---|---|---|
| 1 | 2026 年 Windows 整机预算档位：不同价位该把钱花在哪 ★ | buy/budget-tiers | concept | E1 | M | windows 装机预算 |
| 2 | 品牌整机 / 自装 / 迷你主机：保修、驱动、可维护性怎么权衡 ★ | buy/prebuilt-vs-diy | concept | E1 | S | 品牌机还是组装机 |
| 3 | 买二手/翻新 Windows 机器的验机清单（电池、SMART、TPM、激活状态） ★ | buy/used-checklist | checklist | E1 | M | 二手电脑验机 |
| 4 | 渠道价与促销节奏：怎么判断"真便宜"而不是先涨后降 | buy/pricing-channels | concept | E1 | S | 笔记本什么时候买 |
| 5 | 硬件与 Windows 版本匹配矩阵：26H2 / LTSC / Server 2025 的 CPU、TPM、安全启动要求 | buy/os-hardware-matrix | vendor | E1 | S | windows 11 硬件要求 |

### B. CPU 与平台（`hardware/cpu/`）

| # | 标题 | slug | 类型 | 证据 | 截图 | SEO |
|---|---|---|---|---|---|---|
| 6 | P/E 混合架构与 Windows 调度器：后台任务为什么会跑到 E 核 ★ | cpu/hybrid-cores | concept | E1 | M | 大小核 调度 |
| 7 | 这颗 CPU 被 Windows 支持吗：型号、微码、缓解措施开销怎么查 | cpu/support-microcode | method | E1 | S | cpu 兼容性 |
| 8 | 核心数 vs 频率：WSL2、编译、游戏、虚拟机各自的真实取舍 | cpu/cores-vs-clock | concept | E1 | M | 核心多还是频率高 |
| 9 | 虚拟化四件套：VT-x/AMD-V、IOMMU、SLAT、嵌套虚拟化在 Windows 里怎么验证 | cpu/virtualization-flags | task | E1 + E2 | M | 虚拟化 开启 检查 |
| 10 | 芯片组、PCIe 通道与 USB 控制器：为什么"接口够用"不等于"带宽够用" | cpu/chipset-lanes | concept | E1 | S | 主板 pcie 通道 |

### C. 内存（`hardware/ram/`，已有 ram 总览）

| # | 标题 | slug | 类型 | 证据 | 截图 | SEO |
|---|---|---|---|---|---|---|
| 11 | XMP/EXPO 开不开：开了怎么验证稳定，崩了怎么回退 ★ | ram/xmp-expo | task | E1（`E3 待真机`） | M | xmp 稳定吗 |
| 12 | ECC 在 Windows 上到底有没有用：UDIMM/RDIMM、WHEA 报错与代价 ★ | ram/ecc-whea | concept | E1 | S | ecc 内存 有用吗 |
| 13 | 内存压缩、页面文件与"内存不足"的真实机制 ★ | ram/compression-pagefile | concept | E1 + E2 | L | 内存不足 页面文件 |
| 14 | 双通道/四通道与核显共享显存：为什么"加了内存反而更慢" | ram/channels-uma | concept | E1 | S | 双通道 提升 |
| 15 | 内存故障排查：从 Windows 内存诊断到 MemTest86，再到 RMA | ram/diagnostics | troubleshoot | E1（`E3 待真机`） | M | 内存 检测 报错 |

### D. 存储（`hardware/storage/`，已有 ssd 总览）

| # | 标题 | slug | 类型 | 证据 | 截图 | SEO |
|---|---|---|---|---|---|---|
| 16 | NVMe 代际与 Windows：PCIe 4.0/5.0、散热、掉速在资源管理器里看不见 ★ | storage/nvme-generations | concept | E1 | S | nvme pcie4 pcie5 |
| 17 | HDD 还能干什么：CMR/SMR、NAS 盘与 Windows 存储池 | storage/hdd-cmr-smr | concept | E1 | S | smr cmr 区别 |
| 18 | Storage Spaces 与 ReFS：Windows 软 RAID 的能力边界与坑 ★ | storage/storage-spaces | task | E1 + E2 | M | 存储池 教程 |
| 19 | BitLocker 与硬件加密（eDrive/Opal）：性能、恢复密钥、什么时候别开 | storage/bitlocker-hardware-encryption | task | E1 | M | bitlocker 硬件加密 |
| 20 | 硬盘健康：把 SMART/NVMe 日志读数翻译成"继续用 / 备份 / 换盘" ★ | storage/health-smart | method | E1 | M | 硬盘健康 检测 |

### E. 显卡与驱动（`hardware/gpu/`，已有 nvidia）

| # | 标题 | slug | 类型 | 证据 | 截图 | SEO |
|---|---|---|---|---|---|---|
| 21 | AMD Radeon 驱动与 Adrenalin：分支、回滚、和 Windows Update 抢驱动 ★ | gpu/amd-drivers | vendor | E1 | M | amd 显卡驱动 |
| 22 | Intel Arc 与核显驱动：DCH、Arc Control、核显独显共存 | gpu/intel-drivers | vendor | E1 | M | intel 显卡驱动 |
| 23 | Windows 图形栈：WDDM、HAGS、MPO——"卡顿"往往不是帧率 ★ | gpu/wddm-hags-mpo | concept | E1 | S | 显卡 卡顿 mpo |
| 24 | 驱动回滚与干净安装：DDU 什么时候必要、什么时候有害 | gpu/driver-rollback | task | E1 | M | 显卡驱动 卸载 |
| 25 | 显卡进虚拟机：直通、vGPU、WSL GPU 计算各自的能力边界 | gpu/passthrough | concept | E1 | M | gpu 直通 windows |

### F. 显示、声音与外设（`hardware/display/`）

| # | 标题 | slug | 类型 | 证据 | 截图 | SEO |
|---|---|---|---|---|---|---|
| 26 | Windows HDR 的真实链路：显示器、线材、EDID、Auto HDR 哪一环断 ★ | display/hdr-chain | concept | E1（`E3 待真机`） | M | windows hdr 怎么开 |
| 27 | 高 DPI 与缩放：远程桌面、老程序、多屏为什么糊 ★ | display/dpi-scaling | troubleshoot | E1 | M | 缩放 模糊 |
| 28 | 显示器选择：面板、刷新率、VRR 与 Windows 的兼容开关 | display/monitor-choice | concept | E1 | S | 显示器 怎么选 |
| 29 | 高轮询率鼠标键盘在 Windows 上的真实代价 | display/input-polling | concept | E1 | S | 8000hz 鼠标 |
| 30 | USB4/雷电与扩展坞：认证、供电、显示输出到底受什么限制 ★ | display/usb4-dock | concept | E1 | M | 扩展坞 推荐 |

### G. 笔记本与移动（`hardware/laptop/`）

| # | 标题 | slug | 类型 | 证据 | 截图 | SEO |
|---|---|---|---|---|---|---|
| 31 | Modern Standby 到底睡不睡：怎么查、怎么判断合盖耗电 ★ | laptop/modern-standby | troubleshoot | E1（`E3 待真机`） | M | 笔记本 待机 耗电 |
| 32 | 电池健康：设计容量、循环次数、`powercfg /batteryreport` 怎么读 ★ | laptop/battery-report | method | E1 | M | 电池健康 检测 |
| 33 | 散热与降频：先分清是热墙还是功耗墙，再谈"换个硅脂" ★ | laptop/throttling | method | E1（`E3 待真机`） | M | 笔记本 降频 |
| 34 | 外接显卡与多屏：带宽、驱动与踩坑 | laptop/egpu-multidisplay | concept | E1 | S | 外接显卡 |
| 35 | 电源计划与性能：平衡/高性能/节能到底改了什么 | laptop/power-plans | concept | E1 + E2 | S | 电源计划 区别 |

### H. 整机、供电与散热（`hardware/build/`）

| # | 标题 | slug | 类型 | 证据 | 截图 | SEO |
|---|---|---|---|---|---|---|
| 36 | 电源选型：12VHPWR、瞬态功耗、80 PLUS 的真实含义 ★ | build/psu | concept | E1 | S | 电源 怎么选 瓦数 |
| 37 | 风道与正压负压：温度、灰尘、噪音的三方取舍 | build/airflow | concept | E1 | S | 机箱风道 |
| 38 | 装机顺序与首次开机自检清单 ★ | build/first-boot | checklist | E1 | M | 装机 步骤 |
| 39 | UEFI 设置：TPM/fTPM、安全启动、CSM、Resizable BAR 对 Windows 的影响 ★ | build/uefi-settings | task | E1 | M | bios 设置 tpm |
| 40 | 固件更新：BIOS/ME/SSD 固件该不该更新、怎么回滚 | build/firmware-updates | method | E1 | M | bios 更新 风险 |

### I. homelab 与服务端硬件（`hardware/homelab/`）

| # | 标题 | slug | 类型 | 证据 | 截图 | SEO |
|---|---|---|---|---|---|---|
| 41 | 迷你主机/旧笔记本当 PVE 宿主：核数、内存、网口、功耗怎么算 ★ | homelab/mini-pc-host | concept | E1 + E2 | M | 迷你主机 pve |
| 42 | PVE 宿主内存规划：Windows 虚拟机开销、ballooning 与 swap 的真实行为 ★ | homelab/host-memory | method | E1 + E2（有本站真实数据） | M | pve 内存 规划 |
| 43 | 二手服务器上 Windows Server：iDRAC/iLO、RAID 卡、驱动从哪来 ★ | homelab/used-server | concept | E1 | S | 二手服务器 家用 |
| 44 | 服务器硬件与 Windows Server：ECC、网卡组合、iSCSI、带外管理 | homelab/server-hardware | concept | E1 | S | windows server 硬件 |
| 45 | homelab 网络硬件：2.5G/10G、交换机、VLAN 与 Windows 网卡设置 | homelab/network-hardware | concept | E1 | S | 2.5g 网卡 |

### J. 诊断、测量与生命周期（`hardware/diag/`）

| # | 标题 | slug | 类型 | 证据 | 截图 | SEO |
|---|---|---|---|---|---|---|
| 46 | 硬件故障的证据链：WHEA-Logger、BugCheck、事件 ID 对照表 ★ | diag/whea-bugcheck | troubleshoot | E1 | M | whea 错误 |
| 47 | 蓝屏 0x124 / 0x9C / 0x101 与硬件：从 dump 到 RMA 的判断 ★ | diag/bsod-hardware | troubleshoot | E1 | M | 0x124 蓝屏 |
| 48 | 硬件测量方法：为什么必须固定 build、驱动、电源计划与温度 | diag/measurement-method | method | E1 | M | 跑分 怎么测 |
| 49 | 硬件生命周期与 EOL：什么时候该换而不是修（引用 eol.wiki） | diag/lifecycle-replace | method | E1 | S | 电脑用几年该换 |
| 50 | 退役与数据擦除：SSD/HDD 安全擦除、BitLocker、转卖前检查 ★ | diag/retire-wipe | checklist | E1 | M | 硬盘 数据擦除 |

## 三、如果只做一批，我建议的 15 篇

按"搜索量 × 我能给的证据强度 × 与现有页面互补"排序：

1 ★ `ram/compression-pagefile`（E2，能出真实计数与截图）
13 ★ `storage/health-smart`
20 ★ `laptop/battery-report`
9 `cpu/virtualization-flags`（E2）
18 ★ `storage/storage-spaces`（E2）
42 ★ `homelab/host-memory`（有本站宿主真实数据）
3 ★ `buy/used-checklist`
5 `buy/os-hardware-matrix`
23 ★ `gpu/wddm-hags-mpo`
31 ★ `laptop/modern-standby`
39 ★ `build/uefi-settings`
46 ★ `diag/whea-bugcheck`
47 ★ `diag/bsod-hardware`
21 ★ `gpu/amd-drivers`（顺手补 AMD 厂商 hub）
50 ★ `diag/retire-wipe`

这一批的共同点：要么有我已有的 E2 素材，要么是纯 E1 但搜索需求明确、维护成本低、不会被硬件换代打烂。

## 四、与现有页面的边界（避免写重）

- `windows/install/preflight`：讲"装之前检查什么"；`build/uefi-settings` 讲"BIOS 里每个开关对 Windows 意味着什么"。前者是流程，后者是参考手册。
- `windows/gaming/measure`：讲游戏内测量；`diag/measurement-method` 讲通用硬件测量纪律。互相链接，不重复。
- `windows/gaming/memory-integrity`：已有 HVCI 实测；`cpu/virtualization-flags` 只讲"怎么确认虚拟化能力"，HVCI 只链接。
- `server/start/*`：讲版本与许可；`homelab/server-hardware` 讲机器本身。
- `hardware/overview`（厂商矩阵）：新增 AMD/Intel hub 后需要回填矩阵，属于 21/22 的依赖项。

## 五、落地方式建议（选定后）

- 分 5 个 Phase，每 Phase 10 篇：A+B、C+D、E+F、G+H、I+J。
- 每篇英文为源，中文镜像；新页面统一放 `hardware/<group>/` 子目录，侧边栏新增对应分组。
- 每批结束跑：构建、全站内链审计、1280/390 响应式、来源 URL 200 检查。
- 需要真机的 6 篇（11、15、26、31、33 及 48 的 M-P 部分）先写 E1 版本，等你提供机器后再升级证据等级并补截图。
