# Windows.Homes 41 篇内容路线图

> 用户选定：1-10、12-19、20-33、35-40、48-50。中英双语；按 E1/E2/M-V 证据体系；截图按需，不为每篇硬凑。

## Phase 1 — 版本与选购（已完成）

| # | 页面 | EN | ZH |
|---|---|---|---|
| 1 | 26H2 改了什么 | `windows/start/whats-new-26h2` | 同左 |
| 2 | 25H2 vs 26H2 | `windows/start/25h2-vs-26h2` | 同左 |
| 3 | LTSC 2024 | `windows/start/ltsc` | 同左 |
| 4 | Arm64 兼容性 | `windows/platform/arm64-compatibility` | 同左 |
| 5 | 买 Windows 电脑 | `windows/start/buying-guide` | 同左 |

## Phase 2 — 安装与迁移（已完成）

| # | 页面 | EN / ZH |
|---|---|---|
| 6 | 官方 ISO 与 SHA-256 | `windows/install/iso` |
| 7 | 装前检查：UEFI / Secure Boot / TPM 2.0 | `windows/install/preflight` |
| 8 | 启动盘：MCT / Rufus / Ventoy | `windows/install/boot-media` |
| 9 | 26H2 分区：ESP / MSR / 系统盘 / 恢复 / 数据 | `windows/install/partitions` |
| 10 | 驱动顺序 | `windows/install/drivers` |
| 12 | 换新电脑迁移 | `windows/start/migration` |
| 13 | Windows + Linux 双系统 | `windows/install/dual-boot` |

## Phase 3 — 首设、安全与备份（已完成）

| # | 页面 | EN / ZH |
|---|---|---|
| 14 | 本地账户 vs Microsoft 账户 | `windows/security/account` |
| 15 | BitLocker | `windows/security/bitlocker` |
| 16 | 备份三选一 | `windows/security/backup` |
| 17 | 隐私设置 | `windows/security/privacy` |
| 18 | Defender + SmartScreen | `windows/security/defender` |
| 19 | 回滚与恢复 | `windows/security/rollback` |

## Phase 4 — 游戏、显示、开发与虚拟化（已完成）

### 20-27 游戏/显示（已完成）

| # | 页面 | EN / ZH |
|---|---|---|
| 20 | NVIDIA 干净安装 | `windows/gaming/nvidia-clean-install` |
| 21 | NVIDIA 设置 | `windows/gaming/nvidia-settings` |
| 22 | AMD Adrenalin | `windows/gaming/amd` |
| 23 | Intel Arc | `windows/gaming/intel-arc` |
| 24 | VRR / G-SYNC / FreeSync | `windows/gaming/vrr` |
| 25 | HDR | `windows/gaming/hdr` |
| 26 | 游戏模式 / Game Bar / 全屏优化 | `windows/gaming/game-mode` |
| 27 | 游戏本功耗与散热 | `windows/gaming/laptop-thermals` |

### 28-33 开发与虚拟化（已完成）

| # | 页面 | EN / ZH |
|---|---|---|
| 28 | WSL2 镜像网络 | `windows/dev/wsl-networking` |
| 29 | Windows Terminal + PowerShell 7 | `windows/dev/terminal` |
| 30 | winget | `windows/dev/winget` |
| 31 | Hyper-V / WSL2 / VMware / VirtualBox 共存 | `windows/dev/hyperv-coexistence` |
| 32 | PVE 上的 Windows VM | `windows/dev/pve-windows-vm` |
| 33 | GPU 直通 Windows VM | `windows/dev/gpu-passthrough` |

## Phase 5 — 故障修复、硬件厂商与全站 QA（已完成）

| # | 页面 | EN / ZH |
|---|---|---|
| 35 | Windows Update 卡住 | `windows/fixes/update-stuck` |
| 36 | 启动循环与 WinRE | `windows/fixes/boot-loop` |
| 37 | DISM 与 SFC | `windows/fixes/dism-sfc` |
| 38 | DNS 与代理 | `windows/fixes/dns` |
| 39 | Wi-Fi 与蓝牙 | `windows/fixes/wifi-bluetooth` |
| 40 | 资源管理器与 shell 扩展 | `windows/fixes/explorer` |
| 48 | 海光与摩尔线程 | `hardware/hygon-moore-threads` |
| 49 | SSD 等级 | `hardware/ssd` |
| 50 | 内存容量 | `hardware/ram` |

全站 QA：115 个 Astro 页面构建通过；116 个 HTML 文件、5644 个内部链接 0 broken；新增页面 1280/390 双档无溢出；中英结构成对。
